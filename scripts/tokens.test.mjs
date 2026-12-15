import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { parseHex, ratio } from "./lib/colour.mjs";
import { measureAll } from "./lib/measure.mjs";
import { ANSI_NAMES, ROOT, loadPalette, rulesFor } from "./lib/palette.mjs";

const palette = loadPalette();
const read = (file) => readFileSync(join(ROOT, "tokens", file), "utf8");
const json = (file) => JSON.parse(read(file));
const extension = "com.zacess.contrast";

test("all ten palettes have matching sRGB, hex, CSS, JSON and module values", async () => {
  assert.equal(json("package.json").version, palette.version);
  const { zacess } = json("zacess.tokens.json");
  const themes = json("themes.json");
  assert.deepEqual(Object.keys(zacess), palette.themes.map((theme) => theme.id));
  assert.deepEqual((await import("../tokens/index.js")).default, themes);
  const combined = read("css/themes.css");
  for (const { id, ui, syntax, terminal } of palette.themes) {
    const css = read(`css/${id}.css`);
    assert.ok(combined.includes(css.replace(":root", `[data-zacess-theme="${id}"]`).trim()));
    assert.deepEqual(themes[id].syntax, syntax);
    for (const [key, hex] of Object.entries(ui)) assert.equal(themes[id].ui[key], hex);
    terminal.ansi.forEach((hex, i) => assert.equal(themes[id].terminal[ANSI_NAMES[i]], hex));
    for (const [group, roles] of Object.entries(themes[id])) {
      for (const [role, hex] of Object.entries(roles)) {
        const token = zacess[id][group][role];
        assert.equal(token.$type, "color");
        assert.deepEqual(token.$value, { colorSpace: "srgb", components: parseHex(hex).map((v) => v / 255), hex });
        const name = role.replace(/[A-Z]/g, (letter) => "-" + letter.toLowerCase());
        assert.ok(css.includes(`--zacess-${group}-${name}: ${hex};`));
      }
    }
  }
});

test("every measured pair resolves to both colours and carries the enforced floor", () => {
  const tokens = json("zacess.tokens.json");
  const pairs = json("pairs.json");
  const token = (path) => path.split(".").reduce((object, key) => object[key], tokens);
  for (const { theme, contrastRows, terminalRows } of measureAll(palette)) {
    const rows = pairs[theme.id];
    const expected = [...contrastRows, ...terminalRows];
    assert.equal(rows.length, expected.length);
    assert.equal(new Set(rows.map((row) => JSON.stringify(row))).size, rows.length);
    const group = tokens.zacess[theme.id];
    assert.equal(group.ui.foreground.$extensions[extension][0].floor, theme.textContrast ?? palette.rules.textContrast);
    assert.equal(group.ui.lineHighlight.$extensions[extension][0].kind, "signal");
    assert.equal(group.ui.border.$extensions[extension][0].kind, "non-text");
    for (const [i, pair] of rows.entries()) {
      const { token: path, colour, background, ...proof } = pair;
      const row = expected[i];
      assert.equal(colour, row.text ?? row.colour);
      assert.equal(background, row.background);
      assert.equal(token(path).$value.hex, colour);
      assert.equal(token(proof.on).$value.hex, background);
      assert.equal(proof.wcag2, ratio(colour, background));
      assert.equal(proof.floor, row.floor);
      assert.equal(proof.kind, row.kind);
      assert.ok(path.startsWith(`zacess.${theme.id}.`) && proof.on.startsWith(`zacess.${theme.id}.`));
      assert.ok(proof.wcag2 >= proof.floor);
      assert.ok(token(path).$extensions[extension].some((entry) => JSON.stringify(entry) === JSON.stringify(proof)));
    }
    for (const [i, name] of ANSI_NAMES.entries()) {
      const entry = rows[contrastRows.length + i];
      const floor = theme.terminal.dim?.includes(i) ? palette.rules.ansiFloor : rulesFor(palette, theme).textContrast;
      assert.equal(entry.floor, floor);
      const role = theme.terminal.backgroundRole.includes(i) ? entry.on : entry.token;
      assert.equal(role, `zacess.${theme.id}.terminal.${name}`);
    }
    for (const token of Object.values(tokens.zacess[theme.id].syntax)) {
      assert.ok(token.$extensions[extension].some((p) => p.on === `zacess.${theme.id}.ui.background`));
    }
  }
});
