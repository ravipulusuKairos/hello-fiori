sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], (Controller, JSONModel, MessageBox, MessageToast) => {
    "use strict";

    const collection = "/odata/v4/employees/Employees";
    const legacyKey = "demo.hellofiori.employees";

    return Controller.extend("demo.hellofiori.controller.hello-fiori", {
        onInit() {
            this.getView().setModel(new JSONModel({
                employees: [],
                draft: {},
                editing: false,
                busy: false,
                ready: false
            }), "directory");
            this.onRefresh();
        },

        async onRefresh() {
            const model = this.getView().getModel("directory");
            model.setProperty("/ready", false);
            await this._run("loadError", async () => {
                const employees = [];
                let next = collection;
                while (next) {
                    const page = await this._request(next);
                    employees.push(...page.value);
                    next = page["@odata.nextLink"]
                        ? new URL(page["@odata.nextLink"], new URL(next, window.location.origin)).href
                        : null;
                }
                try {
                    await this._importLegacyEmployees(employees);
                } catch {
                    MessageBox.warning(this._text("migrationError"));
                }
                this._setEmployees(employees);
                model.setProperty("/ready", true);
            });
        },

        onAdd() {
            this._openEditor({ name: "", email: "", department: "" }, "addEmployee");
        },

        onEdit(event) {
            const employee = event.getSource().getBindingContext("directory").getObject();
            this._openEditor({ ...employee }, "editEmployee");
        },

        onCancel() {
            const model = this.getView().getModel("directory");
            model.setProperty("/editing", false);
            model.setProperty("/draft", {});
        },

        async onSave() {
            const model = this.getView().getModel("directory");
            const { ID, name, email, department } = model.getProperty("/draft");
            const fields = { name: name.trim(), email: email.trim(), department: department.trim() };
            if (!fields.name || !fields.department || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
                MessageBox.error(this._text("invalidEmployee"));
                return;
            }

            await this._run("saveError", async () => {
                const employees = model.getProperty("/employees");
                if (ID) {
                    await this._request(`${collection}(${ID})`, "PATCH", fields);
                    this._setEmployees(employees.map((employee) => employee.ID === ID ? { ID, ...fields } : employee));
                } else {
                    const created = await this._request(collection, "POST", fields);
                    this._setEmployees([...employees, created]);
                }
                this.onCancel();
                MessageToast.show(this._text("employeeSaved"));
            });
        },

        onDelete(event) {
            const { ID, name } = event.getSource().getBindingContext("directory").getObject();
            MessageBox.confirm(this._text("confirmDelete", [name]), {
                onClose: (action) => {
                    if (action === MessageBox.Action.OK) {
                        this._run("deleteError", async () => {
                            await this._request(`${collection}(${ID})`, "DELETE");
                            const employees = this.getView().getModel("directory").getProperty("/employees");
                            this._setEmployees(employees.filter((employee) => employee.ID !== ID));
                            MessageToast.show(this._text("employeeDeleted"));
                        });
                    }
                }
            });
        },

        async _importLegacyEmployees(employees) {
            // Read browser storage only to migrate records from the previous version.
            const storage = window.localStorage;
            // eslint-disable-next-line @sap-ux/fiori-tools/sap-no-localstorage
            const previous = storage.getItem(legacyKey);
            if (!previous) {
                return;
            }
            const existingIds = new Set(employees.map((employee) => employee.ID));
            for (const { id, name, email, department } of JSON.parse(previous)) {
                if (!id) {
                    throw new Error("Legacy employee has no ID");
                }
                if (!existingIds.has(id)) {
                    const created = await this._request(collection, "POST", { ID: id, name, email, department });
                    employees.push(created);
                    existingIds.add(id);
                }
            }
            // eslint-disable-next-line @sap-ux/fiori-tools/sap-no-localstorage
            storage.removeItem(legacyKey);
        },

        async _request(url, method = "GET", data) {
            const response = await fetch(url, {
                method,
                headers: data ? { "Content-Type": "application/json", Accept: "application/json" } : { Accept: "application/json" },
                body: data ? JSON.stringify(data) : undefined
            });
            if (!response.ok) {
                const body = await response.json().catch(() => null);
                throw new Error(body?.error?.message || String(response.status));
            }
            return response.status === 204 ? undefined : response.json();
        },

        async _run(errorKey, action) {
            const model = this.getView().getModel("directory");
            if (model.getProperty("/busy")) {
                return;
            }
            model.setProperty("/busy", true);
            try {
                await action();
            } catch (error) {
                MessageBox.error(this._text(errorKey), { details: error.message });
            } finally {
                model.setProperty("/busy", false);
            }
        },

        _setEmployees(employees) {
            const model = this.getView().getModel("directory");
            model.setSizeLimit(Math.max(100, employees.length));
            model.setProperty("/employees", employees);
        },

        _openEditor(employee, titleKey) {
            const model = this.getView().getModel("directory");
            model.setProperty("/draft", employee);
            model.setProperty("/editorTitle", this._text(titleKey));
            model.setProperty("/editing", true);
        },

        _text(key, args) {
            return this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(key, args);
        }
    });
});
