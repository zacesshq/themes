import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import test from "node:test";
import { ROOT } from "./lib/palette.mjs";

// a failed update must leave the last working theme intact even after the first bytes arrive
for (const shell of ["bash", "pwsh"]) {
  test(shell + " keeps a working scheme after a dropped connection", (t) => {
    const home = mkdtempSync(join(tmpdir(), "themes-"));
    t.after(() => rmSync(home, { recursive: true, force: true }));
    const env = { ...process.env, HOME: home, LOCALAPPDATA: home, ZACESS_THEMES_APP: "windows-terminal" };
    const dir = join(home, "Microsoft", "Windows Terminal", "Fragments", "Zacess");
    mkdirSync(dir, { recursive: true });
    const file = join(dir, "zacess.json");
    writeFileSync(file, "previous");
    const args = shell === "bash" ? ["-c", `
      curl() { printf partial > "$4"; return 1; }
      source install.sh windows-terminal
    `] : ["-NoProfile", "-NonInteractive", "-Command", `
      function Invoke-WebRequest {
        param([switch]$UseBasicParsing, $Uri, $OutFile)
        Set-Content $OutFile partial
        throw 'connection lost'
      }
      ./install.ps1
    `];
    const result = spawnSync(shell, args, { cwd: ROOT, env, encoding: "utf8" });
    if (result.error?.code === "ENOENT") return t.skip(shell + " unavailable");
    assert.match(result.stderr, /could not download|connection lost/);
    assert.notEqual(result.status, 0);
    assert.equal(readFileSync(file, "utf8"), "previous");
    assert.deepEqual(readdirSync(dir), ["zacess.json"]);
  });
}
