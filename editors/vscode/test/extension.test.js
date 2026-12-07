// The button and its commands, run against a small stand-in for the VS Code API, so the tests need
// no editor: node --test editors/vscode/test/
"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const extension = require("../extension.js");
const manifest = require("../package.json");

const LABELS = manifest.contributes.themes.map((theme) => theme.label);
const COLOR_THEME = "workbench.colorTheme";
const settle = () => new Promise((resolve) => setTimeout(resolve, 260));

/** the parts of the VS Code API the extension touches, with settings held in two maps */
function fakeVscode({ global = {}, workspace = {}, shownKind = 2 } = {}) {
  const messages = [];
  const registered = new Map();
  const listeners = { theme: [], settings: [] };
  const pickers = [];
  const items = [];
  const api = {
    messages, registered, pickers, items, global, workspace,
    StatusBarAlignment: { Right: 2 },
    ConfigurationTarget: { Global: 1 },
    ColorThemeKind: { Light: 1, Dark: 2, HighContrast: 3, HighContrastLight: 4 },
    MarkdownString: class { constructor(value) { this.value = value; } },
    window: {
      activeColorTheme: { kind: shownKind },
      createStatusBarItem: (id, alignment, priority) => { const item = { id, priority, show() { this.shown = true; }, hide() { this.shown = false; }, dispose() {} }; items.push(item); return item; },
      createQuickPick: () => {
        const handlers = {};
        const picker = {
          items: [], activeItems: [], selectedItems: [],
          onDidChangeActive: (fn) => { handlers.active = fn; },
          onDidAccept: (fn) => { handlers.accept = fn; },
          onDidHide: (fn) => { handlers.hide = fn; },
          show() {}, dispose() {},
          hide() { return handlers.hide(); },
          move(label) { handlers.active([picker.items.find((entry) => entry.label === label)]); },
          accept(label) { picker.selectedItems = [picker.items.find((entry) => entry.label === label)]; return handlers.accept(); },
        };
        pickers.push(picker);
        return picker;
      },
      showInformationMessage: (text) => { messages.push(["information", text]); },
      showWarningMessage: (text) => { messages.push(["warning", text]); },
      onDidChangeActiveColorTheme: (fn) => { listeners.theme.push(fn); return { dispose() {} }; },
    },
    workspace: {
      getConfiguration: () => ({
        get: (key) => workspace[key] ?? global[key],
        inspect: (key) => ({ globalValue: global[key], workspaceValue: workspace[key] }),
        update: async (key, value) => {
          if (value === undefined) delete global[key]; else global[key] = value;
          for (const fn of listeners.settings) fn({ affectsConfiguration: (name) => name === key });
        },
      }),
      onDidChangeConfiguration: (fn) => { listeners.settings.push(fn); return { dispose() {} }; },
    },
    commands: { registerCommand: (id, fn) => { registered.set(id, fn); return { dispose() {} }; } },
  };
  return api;
}

function start(options) {
  const api = fakeVscode(options);
  const context = { subscriptions: [], extension: { packageJSON: manifest } };
  extension.activate(context, api);
  return api;
}

test("the manifest declares what the code registers", () => {
  const api = start();
  assert.deepEqual(manifest.contributes.commands.map((command) => command.command).sort(), [...api.registered.keys()].sort());
  assert.equal(manifest.main, "./extension.js");
  assert.equal(manifest.browser, "./extension.js");
});

test("every family with a light and a dark theme pairs them, both ways", () => {
  const pairs = LABELS.map((label) => [label, extension.partnerOf(label, LABELS)]);
  for (const [label, partner] of pairs) if (partner !== undefined) assert.equal(extension.partnerOf(partner, LABELS), label);
  assert.equal(extension.partnerOf("Zacess Deep Contrast Dark", LABELS), "Zacess Deep Contrast Light");
  assert.equal(extension.partnerOf("Zacess Light", LABELS), "Zacess Dark");
  // the two reader themes stand alone
  assert.equal(extension.partnerOf("Zacess Cream", LABELS), undefined);
  assert.equal(extension.partnerOf("Zacess Yellow on Black", LABELS), undefined);
  assert.equal(pairs.filter(([, partner]) => partner !== undefined).length, 8);
});

test("the button names the current Zacess theme and only the family for any other", () => {
  const ours = start({ global: { [COLOR_THEME]: "Zacess Deep Contrast Dark" } });
  const [previous, button, next] = ours.items;
  assert.equal(button.text, "$(color-mode) Deep Contrast Dark");
  assert.equal(button.command, "zacessThemes.switchLightDark");
  assert.equal(button.accessibilityInformation.label, "Colour theme: Zacess Deep Contrast Dark. Click to switch to Zacess Deep Contrast Light.");
  assert.match(button.tooltip.value, /Click to switch to Zacess Deep Contrast Light\.\n\n\[Choose from all 10 themes\]\(command:zacessThemes\.chooseTheme\)/);
  assert.deepEqual(button.tooltip.isTrusted, { enabledCommands: ["zacessThemes.chooseTheme"] });
  assert.equal(button.shown, true);
  // close enough together that another extension's item cannot sit between them
  assert.ok(previous.priority > button.priority && button.priority > next.priority && previous.priority - next.priority < 0.1);
  // each arrow names the theme it leads to
  assert.deepEqual([previous.shown, previous.tooltip, previous.command], [true, "Previous theme: Zacess High Contrast Dark", "zacessThemes.previousTheme"]);
  assert.deepEqual([next.shown, next.accessibilityInformation.label], [true, "Next theme: Zacess Warm Dark"]);
  const other = start({ global: { [COLOR_THEME]: "Default Dark Modern" } });
  assert.equal(other.items[1].text, "$(color-mode) Zacess");
  assert.match(other.items[1].tooltip.value, /Click to choose a Zacess theme\.$/);
  // with another theme there is no family to step from
  assert.deepEqual([other.items[0].shown, other.items[2].shown], [false, false]);
});

test("the button follows a theme changed anywhere else", async () => {
  const api = start({ global: { [COLOR_THEME]: "Zacess Light" } });
  await api.workspace.getConfiguration().update(COLOR_THEME, "Zacess Cream");
  assert.equal(api.items[1].text, "$(color-mode) Cream");
});

test("the arrows go round the six families and keep the background, past the themes that have one", async () => {
  const api = start({ global: { [COLOR_THEME]: "Zacess Dark" } });
  const seen = [];
  for (let i = 0; i < 6; i += 1) {
    await api.registered.get("zacessThemes.nextTheme")();
    seen.push(api.global[COLOR_THEME]);
  }
  // Cream is light and has no dark partner: the dark side comes back after it
  assert.deepEqual(seen, ["Zacess Yellow on Black", "Zacess Cream", "Zacess High Contrast Dark", "Zacess Deep Contrast Dark", "Zacess Warm Dark", "Zacess Dark"]);
  await api.registered.get("zacessThemes.previousTheme")();
  assert.equal(api.global[COLOR_THEME], "Zacess Warm Dark");
  await api.registered.get("zacessThemes.switchLightDark")();
  await api.registered.get("zacessThemes.nextTheme")();
  assert.equal(api.global[COLOR_THEME], "Zacess Light");
  assert.deepEqual(api.messages, []);
});

test("an arrow that hides while another theme is on comes back with a Zacess theme", async () => {
  const api = start({ global: { [COLOR_THEME]: "Zacess Light" } });
  await api.workspace.getConfiguration().update(COLOR_THEME, "Default Dark Modern");
  assert.equal(api.items[0].shown, false);
  await api.workspace.getConfiguration().update(COLOR_THEME, "Zacess Light");
  assert.equal(api.items[0].shown, true);
});

test("switching goes to the partner and opens the list when there is none", async () => {
  const api = start({ global: { [COLOR_THEME]: "Zacess Warm Light" } });
  await api.registered.get("zacessThemes.switchLightDark")();
  assert.equal(api.global[COLOR_THEME], "Zacess Warm Dark");
  const alone = start({ global: { [COLOR_THEME]: "Zacess Cream" } });
  await alone.registered.get("zacessThemes.switchLightDark")();
  assert.equal(alone.global[COLOR_THEME], "Zacess Cream");
  assert.equal(alone.pickers.length, 1);
});

test("the list previews a theme and puts the old one back when it is left", async () => {
  const api = start({ global: { [COLOR_THEME]: "Default Dark Modern" } });
  api.registered.get("zacessThemes.chooseTheme")();
  const [picker] = api.pickers;
  assert.deepEqual(picker.items.map((entry) => entry.label), LABELS);
  picker.move("Zacess High Contrast Light");
  await settle();
  assert.equal(api.global[COLOR_THEME], "Zacess High Contrast Light");
  await picker.hide();
  assert.equal(api.global[COLOR_THEME], "Default Dark Modern");
});

test("leaving the list removes a setting that was not there before", async () => {
  const api = start();
  api.registered.get("zacessThemes.chooseTheme")();
  api.pickers[0].move("Zacess Dark");
  await settle();
  await api.pickers[0].hide();
  assert.equal(COLOR_THEME in api.global, false);
});

test("accepting keeps the theme and marks the current one in the list", async () => {
  const api = start({ global: { [COLOR_THEME]: "Zacess Dark" } });
  api.registered.get("zacessThemes.chooseTheme")();
  const [picker] = api.pickers;
  assert.equal(picker.items.find((entry) => entry.label === "Zacess Dark").description, "Dark, current theme");
  assert.deepEqual(picker.activeItems.map((entry) => entry.label), ["Zacess Dark"]);
  await picker.accept("Zacess Yellow on Black");
  assert.equal(api.global[COLOR_THEME], "Zacess Yellow on Black");
  assert.deepEqual(api.messages, []);
});

test("while VS Code follows the system, a theme is saved as the preferred one of its kind", async () => {
  const follow = { "window.autoDetectColorScheme": true, "workbench.preferredDarkColorTheme": "Zacess Dark" };
  const api = start({ global: { ...follow }, shownKind: 2 });
  assert.equal(api.items[1].text, "$(color-mode) Dark");
  assert.doesNotMatch(api.items[1].tooltip.value, /switch to/);
  // the arrows stay on the dark side, since the system would not show a light theme now
  assert.equal(api.items[2].tooltip, "Next theme: Zacess Yellow on Black");
  assert.equal(api.items[0].tooltip, "Previous theme: Zacess Warm Dark");
  api.registered.get("zacessThemes.chooseTheme")();
  await api.pickers[0].accept("Zacess Warm Light");
  assert.equal(api.global["workbench.preferredLightColorTheme"], "Zacess Warm Light");
  assert.equal(api.global["workbench.preferredDarkColorTheme"], "Zacess Dark");
  assert.equal(COLOR_THEME in api.global, false);
  assert.equal(api.messages.length, 1);
  assert.match(api.messages[0][1], /saved as your light theme/);
});

test("a workspace that sets its own theme is named, since the choice cannot show there", async () => {
  const api = start({ global: { [COLOR_THEME]: "Zacess Dark" }, workspace: { [COLOR_THEME]: "Default Light Modern" } });
  api.registered.get("zacessThemes.chooseTheme")();
  await api.pickers[0].accept("Zacess Light");
  assert.equal(api.global[COLOR_THEME], "Zacess Light");
  assert.equal(api.messages[0][0], "warning");
});
