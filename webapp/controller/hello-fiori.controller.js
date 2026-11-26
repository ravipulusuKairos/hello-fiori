sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
  ],
  (Controller, JSONModel, MessageBox, MessageToast) => {
    "use strict";

    const storageKey = "demo.hellofiori.employees";

    return Controller.extend("demo.hellofiori.controller.hello-fiori", {
      onInit() {
        const model = new JSONModel({
          employees: [],
          draft: {},
          editing: false,
        });
        this.getView().setModel(model, "directory");
        try {
          const employees = JSON.parse(
            window.localStorage.getItem(storageKey) || "[]",
          );
          if (!Array.isArray(employees)) {
            throw new Error("Expected an employee array");
          }
          model.setSizeLimit(Math.max(100, employees.length));
          model.setProperty("/employees", employees);
        } catch {
          this._storageReadFailed = true;
          MessageBox.error(this._text("loadError"));
        }
      },

      onAdd() {
        this._openEditor(
          { name: "", email: "", department: "" },
          "addEmployee",
        );
      },

      onEdit(event) {
        const employee = event
          .getSource()
          .getBindingContext("directory")
          .getObject();
        this._openEditor({ ...employee }, "editEmployee");
      },

      onCancel() {
        const model = this.getView().getModel("directory");
        model.setProperty("/editing", false);
        model.setProperty("/draft", {});
      },

      onSave() {
        const model = this.getView().getModel("directory");
        const { id, name, email, department } = model.getProperty("/draft");
        const employee = {
          id,
          name: name.trim(),
          email: email.trim(),
          department: department.trim(),
        };
        if (
          !employee.name ||
          !employee.department ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(employee.email)
        ) {
          MessageBox.error(this._text("invalidEmployee"));
          return;
        }

        const employees = model.getProperty("/employees");
        if (!id) {
          employee.id = window.crypto.randomUUID();
        }
        const updated = id
          ? employees.map((current) => (current.id === id ? employee : current))
          : [...employees, employee];
        if (this._storeEmployees(updated)) {
          this.onCancel();
          MessageToast.show(this._text("employeeSaved"));
        }
      },

      onDelete(event) {
        const { id, name } = event
          .getSource()
          .getBindingContext("directory")
          .getObject();
        MessageBox.confirm(this._text("confirmDelete", [name]), {
          onClose: (action) => {
            if (action === MessageBox.Action.OK) {
              const model = this.getView().getModel("directory");
              const remaining = model
                .getProperty("/employees")
                .filter((employee) => employee.id !== id);
              if (this._storeEmployees(remaining)) {
                MessageToast.show(this._text("employeeDeleted"));
              }
            }
          },
        });
      },

      _openEditor(employee, titleKey) {
        const model = this.getView().getModel("directory");
        model.setProperty("/draft", employee);
        model.setProperty("/editorTitle", this._text(titleKey));
        model.setProperty("/editing", true);
      },

      _storeEmployees(employees) {
        try {
          if (this._storageReadFailed) {
            throw new Error("Employee storage could not be loaded");
          }
          window.localStorage.setItem(storageKey, JSON.stringify(employees));
        } catch {
          MessageBox.error(this._text("saveError"));
          return false;
        }
        const model = this.getView().getModel("directory");
        model.setSizeLimit(Math.max(100, employees.length));
        model.setProperty("/employees", employees);
        return true;
      },

      _text(key, args) {
        return this.getOwnerComponent()
          .getModel("i18n")
          .getResourceBundle()
          .getText(key, args);
      },
    });
  },
);
