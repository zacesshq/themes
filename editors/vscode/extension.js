// The status bar button and the two commands of Zacess Themes. One file with no dependencies, so
// the same code runs in desktop VS Code, its forks and the browser (vscode.dev).
"use strict";

const COLOR_THEME = "workbench.colorTheme";
const PREFERRED_LIGHT = "workbench.preferredLightColorTheme";
const PREFERRED_DARK = "workbench.preferredDarkColorTheme";
const DETECT_COLOR_SCHEME = "window.autoDetectColorScheme";
const CHOOSE = "zacessThemes.chooseTheme";
const SWITCH = "zacessThemes.switchLightDark";
const NEXT = "zacessThemes.nextTheme";
const PREVIOUS = "zacessThemes.previousTheme";
// long enough that holding an arrow key in the list does not write a setting for every row passed
const PREVIEW_DELAY_MS = 200;

const KINDS = { vs: "Light", "vs-dark": "Dark", "hc-black": "High contrast dark", "hc-light": "High contrast light" };

/** the name without the family, short enough for the status bar */
function shortName(label) {
  return label.replace(/^Zacess /, "");
}

function isLight(uiTheme) {
  return uiTheme === "vs" || uiTheme === "hc-light";
}

/** the same theme on the other background, when the family has one */
function partnerOf(label, labels) {
  const swapped = label.endsWith(" Light") ? label.replace(/ Light$/, " Dark") : label.endsWith(" Dark") ? label.replace(/ Dark$/, " Light") : undefined;
  return swapped !== undefined && labels.includes(swapped) ? swapped : undefined;
}

/** the themes in the order of the list, a light and dark pair counting as one family */
function families(labels) {
  const found = [];
  for (const label of labels) {
    const partner = partnerOf(label, labels);
    if (partner === undefined || labels.indexOf(partner) > labels.indexOf(label)) found.push(partner === undefined ? [label] : [label, partner]);
  }
  return found;
}

/**
 * The theme one family along, on the same background as now where the family has one. `fits` says
 * whether a theme may be landed on: a family with no such theme is passed over.
 */
function stepFamily(label, labels, steps, wantLight, lightOf, fits = () => true) {
  const all = families(labels);
  const from = all.findIndex((family) => family.includes(label));
  for (let moved = 1; moved <= all.length; moved += 1) {
    const family = all[(((from === -1 && steps < 0 ? 0 : from) + steps * moved) % all.length + all.length) % all.length];
    const member = family.find((entry) => lightOf(entry) === wantLight && fits(entry)) ?? family.find(fits);
    if (member !== undefined && member !== label) return member;
  }
  return undefined;
}

/** the setting VS Code reads a theme from: its preferred themes while it follows the system */
function settingFor(followsSystem, light) {
  if (!followsSystem) return COLOR_THEME;
  return light ? PREFERRED_LIGHT : PREFERRED_DARK;
}

function statusText(label, labels) {
  return `$(color-mode) ${labels.includes(label) ? shortName(label) : "Zacess"}`;
}

function activate(context, vscode = require("vscode")) {
  const themes = context.extension.packageJSON.contributes.themes;
  const labels = themes.map((theme) => theme.label);
  const uiThemeOf = (label) => themes.find((theme) => theme.label === label).uiTheme;
  const settings = () => vscode.workspace.getConfiguration();
  const followsSystem = () => settings().get(DETECT_COLOR_SCHEME) === true;
  const shownLight = () => {
    const { kind } = vscode.window.activeColorTheme;
    return kind === vscode.ColorThemeKind.Light || kind === vscode.ColorThemeKind.HighContrastLight;
  };
  const currentLabel = () => settings().get(settingFor(followsSystem(), shownLight()));

  const lightOf = (label) => isLight(uiThemeOf(label));
  // while VS Code follows the system only a theme of the shown background can appear
  // the background last seen on a theme that has both, kept so that passing Cream or Yellow on Black,
  // which have one each, does not change the side the next family opens on
  let wantedLight;
  const neighbour = (steps) => {
    const follows = followsSystem();
    const light = follows ? shownLight() : wantedLight ?? shownLight();
    return stepFamily(currentLabel(), labels, steps, light, lightOf, follows ? (label) => lightOf(label) === light : undefined);
  };

  // a higher priority sits further left, which puts the arrows either side of the name. The three
  // differ by a hundredth so no other extension's item, which use whole numbers, lands between them
  const previous = vscode.window.createStatusBarItem("zacessThemes.previous", vscode.StatusBarAlignment.Right, 60.33);
  const item = vscode.window.createStatusBarItem("zacessThemes.theme", vscode.StatusBarAlignment.Right, 60.32);
  const next = vscode.window.createStatusBarItem("zacessThemes.next", vscode.StatusBarAlignment.Right, 60.31);
  previous.name = "Zacess Themes: previous theme";
  previous.text = "$(chevron-left)";
  previous.command = PREVIOUS;
  item.name = "Zacess Themes";
  item.command = SWITCH;
  next.name = "Zacess Themes: next theme";
  next.text = "$(chevron-right)";
  next.command = NEXT;

  function refreshArrow(arrow, name, steps, ours) {
    const target = ours ? neighbour(steps) : undefined;
    if (target === undefined) {
      arrow.hide();
      return;
    }
    arrow.tooltip = `${name}: ${target}`;
    arrow.accessibilityInformation = { label: `${name}: ${target}`, role: "button" };
    arrow.show();
  }

  function refresh() {
    const label = currentLabel();
    const ours = labels.includes(label);
    const partner = ours ? partnerOf(label, labels) : undefined;
    if (partner !== undefined) wantedLight = lightOf(label);
    // while VS Code follows the system, the system picks light or dark, so a click cannot
    const switches = partner !== undefined && !followsSystem();
    const hint = switches ? `Click to switch to ${partner}.` : "Click to choose a Zacess theme.";
    const lines = [`**${ours ? label : "Zacess Themes"}**`, hint];
    if (switches) lines.push(`[Choose from all ${labels.length} themes](command:${CHOOSE})`);
    const tooltip = new vscode.MarkdownString(lines.join("\n\n"));
    tooltip.isTrusted = { enabledCommands: [CHOOSE] };
    item.text = statusText(label, labels);
    item.tooltip = tooltip;
    item.accessibilityInformation = { label: ours ? `Colour theme: ${label}. ${hint}` : hint, role: "button" };
    refreshArrow(previous, "Previous theme", -1, ours);
    refreshArrow(next, "Next theme", 1, ours);
  }

  /** writes the theme where VS Code will read it and says so when it cannot show yet */
  async function apply(label, quiet) {
    const follows = followsSystem();
    const light = isLight(uiThemeOf(label));
    const key = settingFor(follows, light);
    await settings().update(key, label, vscode.ConfigurationTarget.Global);
    if (quiet) return key;
    const found = settings().inspect(key);
    const workspace = found.workspaceFolderValue ?? found.workspaceValue;
    if (workspace !== undefined && workspace !== label) {
      vscode.window.showWarningMessage(`This workspace sets its own theme (${key}), so ${label} is saved for your other windows and does not show here.`);
    } else if (follows && light !== shownLight()) {
      vscode.window.showInformationMessage(`VS Code follows your system's colour mode. ${label} is saved as your ${light ? "light" : "dark"} theme and shows when the system is ${light ? "light" : "dark"}.`);
    }
    return key;
  }

  function chooseTheme() {
    const current = currentLabel();
    const picker = vscode.window.createQuickPick();
    picker.title = "Zacess Themes";
    picker.placeholder = "Choose a theme. Move through the list to preview each one";
    picker.matchOnDescription = true;
    picker.items = themes.map((theme) => ({
      label: theme.label,
      description: `${KINDS[theme.uiTheme]}${theme.label === current ? ", current theme" : ""}`,
    }));
    const active = picker.items.find((entry) => entry.label === current);
    if (active !== undefined) picker.activeItems = [active];

    // what each setting held before the first preview, so leaving the list puts everything back
    const before = new Map();
    let timer;
    let accepted = false;
    let ready = false;
    const preview = async (label) => {
      const key = settingFor(followsSystem(), isLight(uiThemeOf(label)));
      if (!before.has(key)) before.set(key, settings().inspect(key).globalValue);
      await apply(label, true);
    };

    picker.onDidChangeActive(([entry]) => {
      // the list reports its first row as it opens, which is not the reader moving
      if (!ready || entry === undefined) return;
      clearTimeout(timer);
      timer = setTimeout(() => preview(entry.label), PREVIEW_DELAY_MS);
    });
    picker.onDidAccept(async () => {
      const [entry] = picker.selectedItems;
      accepted = true;
      clearTimeout(timer);
      picker.hide();
      if (entry !== undefined) await apply(entry.label, false);
    });
    picker.onDidHide(async () => {
      clearTimeout(timer);
      picker.dispose();
      if (accepted) return;
      for (const [key, value] of before) await settings().update(key, value, vscode.ConfigurationTarget.Global);
    });
    picker.show();
    ready = true;
  }

  async function step(steps) {
    const target = neighbour(steps);
    if (target !== undefined) await apply(target, false);
  }

  async function switchLightDark() {
    if (followsSystem()) {
      chooseTheme();
      return;
    }
    const label = currentLabel();
    const partner = labels.includes(label) ? partnerOf(label, labels) : undefined;
    if (partner === undefined) chooseTheme();
    else await apply(partner, false);
  }

  context.subscriptions.push(
    previous,
    item,
    next,
    vscode.commands.registerCommand(CHOOSE, chooseTheme),
    vscode.commands.registerCommand(NEXT, () => step(1)),
    vscode.commands.registerCommand(PREVIOUS, () => step(-1)),
    vscode.commands.registerCommand(SWITCH, switchLightDark),
    vscode.window.onDidChangeActiveColorTheme(refresh),
    vscode.workspace.onDidChangeConfiguration((event) => {
      if ([COLOR_THEME, PREFERRED_LIGHT, PREFERRED_DARK, DETECT_COLOR_SCHEME].some((key) => event.affectsConfiguration(key))) refresh();
    }),
  );
  refresh();
  item.show();
}

function deactivate() {}

module.exports = { activate, deactivate, families, stepFamily, partnerOf, settingFor, shortName, statusText, isLight };
