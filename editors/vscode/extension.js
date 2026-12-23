// The status bar button and the two commands of Zacess Themes. One file with no dependencies, so
// the same code runs in desktop VS Code, its forks and the browser (vscode.dev).
"use strict";

const COLOR_THEME = "workbench.colorTheme";
const PREFERRED = { light: "workbench.preferredLightColorTheme", dark: "workbench.preferredDarkColorTheme" };
const PREFERRED_HIGH_CONTRAST = { light: "workbench.preferredHighContrastLightColorTheme", dark: "workbench.preferredHighContrastColorTheme" };
const DETECT_COLOR_SCHEME = "window.autoDetectColorScheme";
const DETECT_HIGH_CONTRAST = "window.autoDetectHighContrast";
const WATCHED = [COLOR_THEME, ...Object.values(PREFERRED), ...Object.values(PREFERRED_HIGH_CONTRAST), DETECT_COLOR_SCHEME, DETECT_HIGH_CONTRAST];
const CHOOSE = "zacessThemes.chooseTheme";
const SWITCH = "zacessThemes.switchLightDark";
const NEXT = "zacessThemes.nextTheme";
const PREVIOUS = "zacessThemes.previousTheme";
// long enough that holding an arrow key in the list does not write a setting for every row passed
const PREVIEW_DELAY_MS = 200;
// a theme shows well within this once its setting is saved. After it the theme is not going to show
const SHOWN_WITHIN_MS = 1500;

const KINDS = { vs: "Light", "vs-dark": "Dark", "hc-black": "High contrast dark", "hc-light": "High contrast light" };
// the two reader themes carry no Light or Dark in their names. They are each other's partner
const NAMED_PARTNERS = { "Zacess Cream": "Zacess Yellow on Black", "Zacess Yellow on Black": "Zacess Cream" };

/** the name without the family, short enough for the status bar */
function shortName(label) {
  return label.replace(/^Zacess /, "");
}

function isLight(uiTheme) {
  return uiTheme === "vs" || uiTheme === "hc-light";
}

/** the theme of the same family on the other background */
function partnerOf(label, labels) {
  const swapped = NAMED_PARTNERS[label] ?? (label.endsWith(" Light") ? label.replace(/ Light$/, " Dark") : label.replace(/ Dark$/, " Light"));
  return swapped !== label && labels.includes(swapped) ? swapped : undefined;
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

/** the theme some families along, on the wanted background */
function stepFamily(label, labels, steps, wantLight, lightOf) {
  const all = families(labels);
  const from = all.findIndex((family) => family.includes(label));
  const family = all[(((from + steps) % all.length) + all.length) % all.length];
  return family.find((entry) => lightOf(entry) === wantLight);
}

function statusText(label, labels) {
  return `$(color-mode) ${labels.includes(label) ? shortName(label) : "Zacess"}`;
}

function activate(context, vscode = require("vscode"), shownWithin = SHOWN_WITHIN_MS) {
  const themes = context.extension.packageJSON.contributes.themes;
  const labels = themes.map((theme) => theme.label);
  const uiThemeOf = (label) => themes.find((theme) => theme.label === label).uiTheme;
  const lightOf = (label) => isLight(uiThemeOf(label));
  const sideOf = (light) => (light ? "light" : "dark");
  const settings = () => vscode.workspace.getConfiguration();
  const followsSystem = () => settings().get(DETECT_COLOR_SCHEME) === true;
  const kinds = { [vscode.ColorThemeKind.Light]: "vs", [vscode.ColorThemeKind.Dark]: "vs-dark", [vscode.ColorThemeKind.HighContrast]: "hc-black", [vscode.ColorThemeKind.HighContrastLight]: "hc-light" };
  const shownKind = () => kinds[vscode.window.activeColorTheme.kind];
  const shownSide = () => sideOf(isLight(shownKind()));

  /** the kind of any installed theme, ours or not. A setting holds a theme's id where it has one */
  function installedKind(name) {
    for (const extension of vscode.extensions.all) {
      const found = extension.packageJSON.contributes?.themes?.find((theme) => (theme.id ?? theme.label) === name);
      if (found !== undefined) return found.uiTheme;
    }
    return undefined;
  }

  const everydaySetting = () => (followsSystem() ? PREFERRED[shownSide()] : COLOR_THEME);
  const highContrastSetting = () => PREFERRED_HIGH_CONTRAST[shownSide()];

  // in the system's high contrast mode VS Code reads two other settings and says nothing about it to
  // an extension. It shows when the theme on screen is of a different kind from the everyday setting
  // and of the same kind as the high contrast one
  let highContrastMode = false;
  function look() {
    const everyday = installedKind(settings().get(everydaySetting()));
    highContrastMode = settings().get(DETECT_HIGH_CONTRAST) === true && everyday !== undefined && everyday !== shownKind() && installedKind(settings().get(highContrastSetting())) === shownKind();
  }
  /** both settings hold the kind on screen, which leaves no way to tell which one VS Code read */
  const eitherSetting = () => settings().get(DETECT_HIGH_CONTRAST) === true && installedKind(settings().get(everydaySetting())) === shownKind() && installedKind(settings().get(highContrastSetting())) === shownKind();

  const systemPicks = () => highContrastMode || followsSystem();
  const currentLabel = () => settings().get(highContrastMode ? highContrastSetting() : everydaySetting());
  const neighbour = (steps) => {
    const label = currentLabel();
    return stepFamily(label, labels, steps, systemPicks() ? shownSide() === "light" : lightOf(label), lightOf);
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
    if (!ours) {
      arrow.hide();
      return;
    }
    const target = neighbour(steps);
    arrow.tooltip = `${name}: ${target}`;
    arrow.accessibilityInformation = { label: `${name}: ${target}`, role: "button" };
    arrow.show();
  }

  function refresh() {
    const label = currentLabel();
    const ours = labels.includes(label);
    // while the system picks light or dark, a click cannot. It offers the themes that can show
    const switches = ours && !systemPicks();
    const hint = switches ? `Click to switch to ${partnerOf(label, labels)}.` : systemPicks() ? `Click to choose a ${shownSide()} Zacess theme.` : "Click to choose a Zacess theme.";
    const lines = [`**${ours ? label : "Zacess Themes"}**`, hint];
    if (systemPicks()) lines.push(highContrastMode ? "Your system's high contrast mode picks light or dark." : "VS Code follows your system's light or dark mode.");
    if (switches) lines.push(`[Choose from all ${labels.length} themes](command:${CHOOSE})`);
    const tooltip = new vscode.MarkdownString(lines.join("\n\n"));
    tooltip.isTrusted = { enabledCommands: [CHOOSE] };
    item.text = statusText(label, labels);
    item.tooltip = tooltip;
    item.accessibilityInformation = { label: ours ? `Colour theme: ${label}. ${hint}` : hint, role: "button" };
    refreshArrow(previous, "Previous theme", -1, ours);
    refreshArrow(next, "Next theme", 1, ours);
  }

  /** resolves with true once a theme of this kind is on screen and with false when it never comes */
  function shows(kind) {
    if (shownKind() === kind) return Promise.resolve(true);
    return new Promise((resolve) => {
      const done = (value) => {
        clearTimeout(timer);
        listener.dispose();
        resolve(value);
      };
      const timer = setTimeout(() => done(false), shownWithin);
      const listener = vscode.window.onDidChangeActiveColorTheme(() => { if (shownKind() === kind) done(true); });
    });
  }

  async function write(key, value, before) {
    if (before !== undefined && !before.has(key)) before.set(key, settings().inspect(key).globalValue);
    await settings().update(key, value, vscode.ConfigurationTarget.Global);
  }

  /** saves the theme where VS Code will read it and says so when it still cannot show */
  async function apply(label, { quiet = false, before } = {}) {
    try {
      const side = sideOf(lightOf(label));
      const kind = uiThemeOf(label);
      const key = highContrastMode ? PREFERRED_HIGH_CONTRAST[side] : followsSystem() ? PREFERRED[side] : COLOR_THEME;
      const both = !highContrastMode && kind === shownKind() && eitherSetting();
      await write(key, label, before);
      if (both) await write(PREFERRED_HIGH_CONTRAST[side], label, before);
      const found = settings().inspect(key);
      const workspace = found.workspaceFolderValue ?? found.workspaceValue;
      if (workspace !== undefined && workspace !== label) {
        if (!quiet) vscode.window.showWarningMessage(`This workspace sets its own theme (${key}). ${label} is saved for your other windows and does not show here.`);
        return;
      }
      if (await shows(kind)) return;
      look();
      refresh();
      if (!highContrastMode) {
        // the system changed sides while the list was open
        if (!quiet && followsSystem() && side !== shownSide()) vscode.window.showInformationMessage(`${label} is saved as your ${side} theme and shows when your system is ${side}.`);
        return;
      }
      if (side === shownSide()) {
        await write(PREFERRED_HIGH_CONTRAST[side], label, before);
        return;
      }
      if (quiet) return;
      const stop = "Stop Following the System";
      const answer = await vscode.window.showInformationMessage(`${label} is saved but cannot show yet. Your system's high contrast mode is on and picks a ${shownSide()} theme.`, stop);
      if (answer === stop) await stopFollowing(label);
    } catch (error) {
      if (!quiet) vscode.window.showErrorMessage(`We could not save the theme. ${error.message}`);
    }
  }

  /** hands the choice of theme back to the person, starting from the given theme. False when a workspace prevents it */
  async function stopFollowing(label) {
    const found = settings().inspect(DETECT_COLOR_SCHEME);
    if ((found.workspaceFolderValue ?? found.workspaceValue) === true) {
      vscode.window.showWarningMessage(`This workspace follows the system (${DETECT_COLOR_SCHEME}). Turn that off in the workspace settings to choose from all ${labels.length} themes.`);
      return false;
    }
    // the theme is saved first, which keeps the screen from passing through another one
    if (label !== undefined) await write(COLOR_THEME, label);
    if (followsSystem()) await write(DETECT_COLOR_SCHEME, false);
    if (highContrastMode) await write(DETECT_HIGH_CONTRAST, false);
    highContrastMode = false;
    refresh();
    return true;
  }

  function chooseTheme() {
    const current = currentLabel();
    const locked = systemPicks();
    const side = shownSide();
    const other = side === "light" ? "dark" : "light";
    const picker = vscode.window.createQuickPick();
    picker.title = "Zacess Themes";
    picker.placeholder = locked
      ? `Your system picks ${side}. These are the ${side} themes. Move through the list to preview each one`
      : "Choose a theme. Move through the list to preview each one";
    picker.matchOnDescription = true;
    picker.items = themes.filter((theme) => !locked || sideOf(isLight(theme.uiTheme)) === side).map((theme) => ({
      label: theme.label,
      description: `${KINDS[theme.uiTheme]}${theme.label === current ? ", current theme" : ""}`,
    }));
    if (locked) {
      picker.items = [...picker.items, {
        label: `Show the ${other} themes too`,
        description: highContrastMode ? "VS Code stops following your system's high contrast mode" : "VS Code stops following your system's light and dark mode",
        alwaysShow: true,
        stops: true,
      }];
    }
    const active = picker.items.find((entry) => entry.label === current);
    if (active !== undefined) picker.activeItems = [active];

    // what each setting held before the first preview, so leaving the list puts everything back
    const before = new Map();
    let timer;
    let previewing = Promise.resolve();
    let latest = 0;
    let accepted = false;
    let ready = false;
    async function putBack() {
      // a preview still being saved would otherwise land after the old value
      await previewing;
      for (const [key, value] of before) await settings().update(key, value, vscode.ConfigurationTarget.Global);
    }

    picker.onDidChangeActive(([entry]) => {
      // the list reports its first row as it opens, which is not the reader moving
      if (!ready || entry === undefined) return;
      clearTimeout(timer);
      if (entry.stops) return;
      timer = setTimeout(() => {
        const turn = (latest += 1);
        // one at a time, passing over any the reader has already moved on from
        previewing = previewing.then(() => (turn === latest ? apply(entry.label, { quiet: true, before }) : undefined));
      }, PREVIEW_DELAY_MS);
    });
    picker.onDidAccept(async () => {
      const [entry] = picker.selectedItems;
      accepted = true;
      clearTimeout(timer);
      picker.hide();
      if (entry?.stops) {
        await putBack();
        if (await stopFollowing(labels.includes(current) ? current : undefined)) chooseTheme();
      } else if (entry !== undefined) {
        await previewing;
        await apply(entry.label);
      }
    });
    picker.onDidHide(async () => {
      clearTimeout(timer);
      picker.dispose();
      if (!accepted) await putBack();
    });
    picker.show();
    ready = true;
  }

  async function step(steps) {
    if (labels.includes(currentLabel())) await apply(neighbour(steps));
    else chooseTheme();
  }

  async function switchLightDark() {
    const label = currentLabel();
    if (systemPicks() || !labels.includes(label)) chooseTheme();
    else await apply(partnerOf(label, labels));
  }

  let looking;
  context.subscriptions.push(
    previous,
    item,
    next,
    vscode.commands.registerCommand(CHOOSE, chooseTheme),
    vscode.commands.registerCommand(NEXT, () => step(1)),
    vscode.commands.registerCommand(PREVIOUS, () => step(-1)),
    vscode.commands.registerCommand(SWITCH, switchLightDark),
    vscode.window.onDidChangeActiveColorTheme(() => { look(); refresh(); }),
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (!WATCHED.some((key) => event.affectsConfiguration(key))) return;
      refresh();
      // the setting changes a moment before the theme. The two are only compared once it had time to show
      clearTimeout(looking);
      looking = setTimeout(() => { look(); refresh(); }, shownWithin);
    }),
    { dispose: () => clearTimeout(looking) },
  );
  look();
  refresh();
  item.show();
}

function deactivate() {}

module.exports = { activate, deactivate, families, stepFamily, partnerOf, shortName, statusText, isLight };
