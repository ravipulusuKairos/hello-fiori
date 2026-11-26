sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast"
], (Controller, MessageToast) => {
    "use strict";

    return Controller.extend("demo.hellofiori.controller.hello-fiori", {
        onSayHello() {
            const name = this.byId("nameInput").getValue().trim();
            MessageToast.show(name ? `Hello, ${name}!` : "Hello!");
        }
    });
});
