/*global QUnit*/

sap.ui.define([
	"demo/hellofiori/controller/hello-fiori.controller"
], function (Controller) {
	"use strict";

	QUnit.module("hello-fiori Controller");

	QUnit.test("I should test the hello-fiori controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
