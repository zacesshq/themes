// The button and its commands, run against a small stand-in for the VS Code API, so the tests need
// no editor: npm test
"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const extension = require("../extension.js");
const manifest = require("../package.json");

const THEMES = manifest.contributes.themes;
const LABELS = THEMES.map((theme) => theme.label);
const COLOR_THEME = "workbench.colorTheme";
const FOLLOW = "window.autoDetectColorScheme";
const DETECT_HIGH_CONTRAST = "window.autoDetectHighContrast";
const LIGHT = "workbench.preferredLightColorTheme";
const DARK = "workbench.preferredDarkColorTheme";
const CONTRAST_DARK = "workbench.preferredHighContrastColorTheme";
const CONTRAST_LIGHT = "workbench.preferredHighContrastLightColorTheme";
const SHOWN_WITHIN = 30;
const settle = () => new Promise((resolve) => setTimeout(resolve, 260));
const showing = () => new Promise((resolve) => setTimeout(resolve, 10));
const BUILT_IN = { id: "vscode.theme-defaults", packageJSON: { contributes: { themes: [
  { id: "Default Dark Modern", label: "%dark%", uiTheme: "vs-dark" },
  { id: "Default Light Modern", label: "%light%", uiTheme: "vs" },
  { id: "Default High Contrast", label: "%hc%", uiTheme: "hc-black" },
  { id: "Default High Contrast Light", label: "%hcLight%", uiTheme: "hc-light" },
] } } };
const DEFAULTS = {
  [COLOR_THEME]: "Default Dark Modern", [LIGHT]: "Default Light Modern", [DARK]: "Default Dark Modern",
  [CONTRAST_DARK]: "Default High Contrast", [CONTRAST_LIGHT]: "Default High Contrast Light",
  [FOLLOW]: false, [DETECT_HIGH_CONTRAST]: true,
};

/**
 * The parts of the VS Code API the extension touches. It picks the theme on screen the way VS Code
 * does: high contrast mode first, then the system's light or dark mode, then the one theme setting.
 */
function fakeVscode({ global = {}, workspace = {}, system = {}, refuse } = {}) {
  const host = { dark: true, highContrast: false, ...system };
  const messages = [];
  const registered = new Map();
  const listeners = { theme: new Set(), settings: new Set() };
  const pickers = [];
  const items = [];
  const kindOf = { vs: 1, "vs-dark": 2, "hc-black": 3, "hc-light": 4 };
  const read = (key) => workspace[key] ?? global[key] ?? DEFAULTS[key];
  const on = (set) => (fn) => { set.add(fn); return { dispose: () => set.delete(fn) }; };
  const shown = () => {
    const key = read(DETECT_HIGH_CONTRAST) && host.highContrast ? (host.dark ? CONTRAST_DARK : CONTRAST_LIGHT) : read(FOLLOW) ? (host.dark ? DARK : LIGHT) : COLOR_THEME;
    return read(key);
  };
  const uiTheme = (name) => [...THEMES, ...BUILT_IN.packageJSON.contributes.themes].find((theme) => (theme.id ?? theme.label) === name).uiTheme;
  let onScreen = shown();
  // the theme follows its setting a moment later, as it does in VS Code
  const show = () => setTimeout(() => {
    if (shown() === onScreen) return;
    onScreen = shown();
    api.window.activeColorTheme = { kind: kindOf[uiTheme(onScreen)] };
    for (const fn of [...listeners.theme]) fn();
  }, 2);
  const api = {
    messages, registered, pickers, items, global, workspace,
    onScreen: () => onScreen,
    system: (change) => { Object.assign(host, change); show(); },
    StatusBarAlignment: { Right: 2 },
    ConfigurationTarget: { Global: 1 },
    ColorThemeKind: { Light: 1, Dark: 2, HighContrast: 3, HighContrastLight: 4 },
    MarkdownString: class { constructor(value) { this.value = value; } },
    extensions: { all: [BUILT_IN, { id: "zacess.zacess-themes", packageJSON: manifest }, { id: "no.themes", packageJSON: {} }] },
    window: {
      activeColorTheme: { kind: kindOf[uiTheme(onScreen)] },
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
      showInformationMessage: async (text, ...actions) => { messages.push(["information", text]); return api.press === undefined ? undefined : actions.find((action) => action === api.press); },
      showWarningMessage: async (text) => { messages.push(["warning", text]); },
      showErrorMessage: async (text) => { messages.push(["error", text]); },
      onDidChangeActiveColorTheme: on(listeners.theme),
    },
    workspace: {
      getConfiguration: () => ({
        get: read,
        inspect: (key) => ({ globalValue: global[key], workspaceValue: workspace[key] }),
        update: async (key, value) => {
          if (refuse !== undefined) throw new Error(refuse);
          if (value === undefined) delete global[key]; else global[key] = value;
          for (const fn of [...listeners.settings]) fn({ affectsConfiguration: (name) => name === key });
          show();
        },
      }),
      onDidChangeConfiguration: on(listeners.settings),
    },
    commands: { registerCommand: (id, fn) => { registered.set(id, fn); return { dispose() {} }; } },
  };
  return api;
}

function start(options) {
  const api = fakeVscode(options);
  const context = { subscriptions: [], extension: { packageJSON: manifest } };
  extension.activate(context, api, SHOWN_WITHIN);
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
  assert.equal(extension.partnerOf("Zacess Cream", LABELS), "Zacess Yellow on Black");
  // the button does the same thing on every theme only while each has a partner on the other side
  const light = (label) => extension.isLight(THEMES.find((theme) => theme.label === label).uiTheme);
  for (const [label, partner] of pairs) assert.notEqual(light(label), light(partner), label);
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

test("the arrows go round the five families and keep the background", async () => {
  const api = start({ global: { [COLOR_THEME]: "Zacess Dark" } });
  const seen = [];
  for (let i = 0; i < 5; i += 1) {
    await api.registered.get("zacessThemes.nextTheme")();
    await showing();
    seen.push(api.onScreen());
  }
  assert.deepEqual(seen, ["Zacess Yellow on Black", "Zacess High Contrast Dark", "Zacess Deep Contrast Dark", "Zacess Warm Dark", "Zacess Dark"]);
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

test("a click switches sides on every Zacess theme and back again", async () => {
  for (const label of LABELS) {
    const api = start({ global: { [COLOR_THEME]: label } });
    await api.registered.get("zacessThemes.switchLightDark")();
    assert.equal(api.onScreen(), extension.partnerOf(label, LABELS));
    await api.registered.get("zacessThemes.switchLightDark")();
    assert.equal(api.onScreen(), label);
    assert.equal(api.pickers.length, 0);
    assert.deepEqual(api.messages, []);
  }
});

test("with another theme on, every command opens the list", async () => {
  const api = start({ global: { [COLOR_THEME]: "Default Dark Modern" } });
  for (const id of ["switchLightDark", "nextTheme", "previousTheme"]) await api.registered.get(`zacessThemes.${id}`)();
  assert.equal(api.pickers.length, 3);
  assert.equal(api.onScreen(), "Default Dark Modern");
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

for (const dark of [true, false]) {
  const [side, other, key, start_] = dark ? ["dark", "light", DARK, "Zacess Dark"] : ["light", "dark", LIGHT, "Zacess Light"];
  const onSide = THEMES.filter((theme) => extension.isLight(theme.uiTheme) !== dark).map((theme) => theme.label);

  test(`while VS Code follows a ${side} system, every theme on offer can show`, async () => {
    const api = start({ global: { [FOLLOW]: true, [key]: start_ }, system: { dark } });
    assert.equal(api.items[1].accessibilityInformation.label, `Colour theme: ${start_}. Click to choose a ${side} Zacess theme.`);
    assert.doesNotMatch(api.items[1].tooltip.value, /switch to/);
    for (const label of onSide) {
      await api.registered.get("zacessThemes.switchLightDark")();
      const picker = api.pickers.at(-1);
      assert.deepEqual(picker.items.map((entry) => entry.label), [...onSide, `Show the ${other} themes too`]);
      await picker.accept(label);
      await settle();
      assert.equal(api.onScreen(), label);
    }
    for (let i = 0; i < 5; i += 1) {
      const target = api.items[2].tooltip.replace("Next theme: ", "");
      await api.registered.get("zacessThemes.nextTheme")();
      await settle();
      assert.equal(api.onScreen(), target);
    }
    assert.equal(api.global[COLOR_THEME], undefined);
    assert.deepEqual(api.messages, []);
  });

  test(`the last row stops following a ${side} system and opens all ten themes`, async () => {
    const api = start({ global: { [FOLLOW]: true, [key]: start_ }, system: { dark } });
    api.registered.get("zacessThemes.chooseTheme")();
    await api.pickers[0].accept(`Show the ${other} themes too`);
    assert.equal(api.global[FOLLOW], false);
    assert.equal(api.onScreen(), start_);
    assert.deepEqual(api.pickers[1].items.map((entry) => entry.label), LABELS);
    await api.pickers[1].accept(extension.partnerOf(start_, LABELS));
    assert.equal(api.onScreen(), extension.partnerOf(start_, LABELS));
  });

  test(`in the system's high contrast mode on a ${side} system, a choice shows`, async () => {
    const api = start({ global: { [COLOR_THEME]: start_ }, system: { dark, highContrast: true } });
    // VS Code shows its own high contrast theme, which the button must not call ours
    assert.equal(api.items[1].text, "$(color-mode) Zacess");
    for (const label of onSide) {
      api.registered.get("zacessThemes.chooseTheme")();
      const picker = api.pickers.at(-1);
      await picker.accept(label);
      await settle();
      assert.equal(api.onScreen(), label);
    }
    assert.deepEqual(api.messages, []);
    // the everyday theme is not touched while the button knows the mode is on
    assert.equal(LABELS.includes(api.global[COLOR_THEME]), true);
  });
}

test("a high contrast theme shows even when nothing tells the two modes apart", async () => {
  // both settings hold a dark high contrast theme, which means the one on screen says nothing about the mode
  const api = start({ global: { [COLOR_THEME]: "Zacess High Contrast Dark" }, system: { highContrast: true } });
  await api.registered.get("zacessThemes.nextTheme")();
  await settle();
  assert.equal(api.onScreen(), "Zacess Deep Contrast Dark");
});

test("a theme high contrast mode keeps off the screen is explained and can be shown", async () => {
  const options = { global: { [COLOR_THEME]: "Zacess High Contrast Dark" }, system: { highContrast: true } };
  const told = start({ ...options, global: { ...options.global } });
  await told.registered.get("zacessThemes.switchLightDark")();
  assert.match(told.messages[0][1], /Zacess High Contrast Light is saved but cannot show yet\. Your system's high contrast mode is on/);
  const stops = start({ ...options, global: { ...options.global } });
  stops.press = "Stop Following the System";
  await stops.registered.get("zacessThemes.switchLightDark")();
  await settle();
  assert.equal(stops.onScreen(), "Zacess High Contrast Light");
  assert.equal(stops.global[DETECT_HIGH_CONTRAST], false);
});

test("the button follows the system when it changes sides", async () => {
  const api = start({ global: { [FOLLOW]: true, [DARK]: "Zacess Warm Dark", [LIGHT]: "Zacess Cream" } });
  assert.equal(api.items[1].text, "$(color-mode) Warm Dark");
  api.system({ dark: false });
  await settle();
  assert.equal(api.items[1].text, "$(color-mode) Cream");
});

test("leaving the list while the system picks puts every setting back", async () => {
  for (const system of [{}, { highContrast: true }]) {
    const global = { [FOLLOW]: true, [DARK]: "Zacess High Contrast Dark" };
    const api = start({ global: { ...global }, system });
    api.registered.get("zacessThemes.chooseTheme")();
    for (const label of ["Zacess Warm Dark", "Zacess Deep Contrast Dark"]) {
      api.pickers[0].move(label);
      await settle();
      assert.equal(api.onScreen(), label);
    }
    await api.pickers[0].hide();
    assert.deepEqual(api.global, global);
  }
});

test("a setting VS Code refuses to save is reported", async () => {
  const api = start({ global: { [COLOR_THEME]: "Zacess Dark" }, refuse: "The settings file has errors." });
  await api.registered.get("zacessThemes.switchLightDark")();
  assert.deepEqual(api.messages, [["error", "We could not save the theme. The settings file has errors."]]);
});

test("a workspace that follows the system is named when it cannot be stopped from here", async () => {
  const api = start({ global: { [DARK]: "Zacess Dark" }, workspace: { [FOLLOW]: true } });
  api.registered.get("zacessThemes.chooseTheme")();
  await api.pickers[0].accept("Show the light themes too");
  assert.equal(api.pickers.length, 1);
  assert.match(api.messages[0][1], /^This workspace follows the system/);
});

test("a workspace that sets its own theme is named, since the choice cannot show there", async () => {
  const api = start({ global: { [COLOR_THEME]: "Zacess Dark" }, workspace: { [COLOR_THEME]: "Default Light Modern" } });
  api.registered.get("zacessThemes.chooseTheme")();
  await api.pickers[0].accept("Zacess Light");
  assert.equal(api.global[COLOR_THEME], "Zacess Light");
  assert.equal(api.messages[0][0], "warning");
});
