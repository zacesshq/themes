import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseHex } from "./colour.mjs";
import { measureAll, windowsSelectionText } from "./measure.mjs";
import { ANSI_NAMES, ROOT, terminalText } from "./palette.mjs";

const extension = "com.zacess.contrast";
const json = (value) => JSON.stringify(value, null, 2) + "\n";
const entries = (obj, fn) => Object.fromEntries(Object.entries(obj).map(([key, value]) => [key, fn(value, key)]));

function colours(theme) {
  const { ui, syntax, terminal } = theme;
  return {
    ui: { ...ui, code: ui.code ?? syntax.string, matchOutline: ui.matchOutline ?? ui.accent },
    syntax,
    terminal: {
      ...terminalText(theme),
      cursorText: ui.background,
      windowsSelectionText: windowsSelectionText(ui.selectionStrong),
      ...Object.fromEntries(ANSI_NAMES.map((name, i) => [name, terminal.ansi[i]])),
    },
  };
}

function colorToken(hex) {
  return {
    $type: "color",
    $value: { colorSpace: "srgb", components: parseHex(hex).map((v) => v / 255), hex },
  };
}

function proofs({ theme, contrastRows, terminalRows }, groups) {
  const pairs = [];
  const path = (name) => `zacess.${theme.id}.${name}`;
  const resolve = (name) => {
    const [group, role] = name.split(".");
    return groups[group][role];
  };
  function add(item, on, row) {
    const token = resolve(item);
    const colour = token.$value.hex;
    const background = resolve(on).$value.hex;
    if (colour !== (row.text ?? row.colour) || background !== row.background || row.ratio < row.floor) {
      throw new Error(`${path(item)} on ${path(on)} does not match a passing palette measurement`);
    }
    const proof = { on: path(on), wcag2: row.ratio, floor: row.floor, kind: row.kind };
    token.$extensions ??= { [extension]: [] };
    token.$extensions[extension].push(proof);
    pairs.push({ token: path(item), colour, background, ...proof });
  }
  for (const row of contrastRows) {
    const item = row.item.replace(/^selectionText\./, "ui.").replace(/^windowsTerminal\.selectionText$/, "terminal.windowsSelectionText");
    add(item, row.on.includes(".") ? row.on : `ui.${row.on}`, row);
  }
  for (const [i, row] of terminalRows.entries()) {
    const slot = `terminal.${ANSI_NAMES[i]}`;
    // a slot used as a fill is the surface under terminal text, never the foreground
    if (row.role === "background") add("terminal.foreground", slot, row);
    else add(slot, "ui.background", row);
  }
  return pairs;
}

function css(selector, groups) {
  const lines = [];
  for (const [group, roles] of Object.entries(groups)) {
    for (const [role, hex] of Object.entries(roles)) {
      const name = role.replace(/[A-Z]/g, (letter) => "-" + letter.toLowerCase());
      lines.push(`  --zacess-${group}-${name}: ${hex};`);
    }
  }
  return `${selector} {\n${lines.join("\n")}\n}\n`;
}

export function buildTokens(palette, write) {
  const zacess = {};
  const themes = {};
  const pairs = {};
  const combined = [];
  for (const result of measureAll(palette)) {
    const { id } = result.theme;
    const groups = colours(result.theme);
    themes[id] = groups;
    zacess[id] = entries(groups, (roles) => entries(roles, colorToken));
    pairs[id] = proofs(result, zacess[id]);
    write(`tokens/css/${id}.css`, css(":root", groups));
    combined.push(css(`[data-zacess-theme="${id}"]`, groups));
  }
  write("tokens/css/themes.css", combined.join("\n"));
  write("tokens/zacess.tokens.json", json({ zacess }));
  write("tokens/pairs.json", json(pairs));
  write("tokens/themes.json", json(themes));
  write("tokens/index.js", 'import themes from "./themes.json" with { type: "json" };\nexport { themes };\nexport default themes;\n');
  write("tokens/index.d.ts", `declare const themes: ${json(themes).trim()};
export type ThemeName = keyof typeof themes;
export type Theme = (typeof themes)[ThemeName];
export { themes };
export default themes;
`);
  write("tokens/LICENSE", readFileSync(join(ROOT, "LICENSE"), "utf8"));
  write("tokens/package.json", json({
    name: "zacess-tokens",
    version: palette.version,
    description: "The Zacess colour themes as design tokens, CSS and JavaScript with the measured contrast of every pair",
    license: "MIT",
    homepage: "https://zacess.com/themes/",
    repository: { type: "git", url: "git+https://github.com/zacesshq/themes.git", directory: "tokens" },
    bugs: "https://github.com/zacesshq/themes/issues",
    keywords: ["accessibility", "contrast", "design-tokens", "low-vision", "theme", "wcag"],
    type: "module",
    types: "./index.d.ts",
    exports: {
      ".": { types: "./index.d.ts", import: "./index.js" },
      "./themes.json": "./themes.json",
      "./pairs.json": "./pairs.json",
      "./zacess.tokens.json": "./zacess.tokens.json",
      "./css/*.css": "./css/*.css",
    },
    sideEffects: ["*.css"],
    files: ["css", "index.js", "index.d.ts", "pairs.json", "themes.json", "zacess.tokens.json"],
  }));
}
