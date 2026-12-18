import { test } from "node:test";
import assert from "node:assert/strict";
import FormClass from "../src/js/classes/FormClass.js";

function createTab(name, displayState) {
  return {
    name,
    getDisplayState: () => displayState,
    // Like Xrm, addTabStateChange returns nothing
    addTabStateChange(handler) {
      this.handler = handler;
    },
  };
}

function createFormContext(tabs) {
  return {
    ui: {
      getFormType: () => 2,
      tabs: {
        forEach: (cb) => tabs.forEach(cb),
        get: (name) => tabs.find((t) => t.name === name),
      },
    },
  };
}

test("constructor registers a tab state change handler on each tab", () => {
  const tabs = [createTab("general", "expanded"), createTab("details", "collapsed")];
  const formContext = createFormContext(tabs);

  const form = new FormClass({ getFormContext: () => formContext });

  assert.equal(form.formContext, formContext);
  tabs.forEach((t) => assert.equal(typeof t.handler, "function"));
});

test("expanding a tab refreshes formContext from the execution context", () => {
  const tab = createTab("general", "expanded");
  const form = new FormClass({ getFormContext: () => createFormContext([tab]) });
  const newFormContext = createFormContext([tab]);

  tab.handler({
    getFormContext: () => newFormContext,
    _eventSource: { _controlName: "general" },
  });

  assert.equal(form.formContext, newFormContext);
});
