# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.6.1] - 2026-12-31

### Fixed

- Changed lines keep their text in VS Code's diff view in Zacess High Contrast Light and Dark, Deep Contrast Light and Dark and Yellow on Black. With `editor.experimentalGpuAcceleration` on, VS Code drew the coloured fill over the code. These five themes now mark a changed line with its dashed outline, its sign and the coloured gutter. The fill behind the code is gone (#109).

## [1.6.0] - 2026-12-23

### Fixed

- The VS Code status bar button works while VS Code follows the system. Choosing a theme for the other side used to save it and show nothing. A click now lists only the themes that can show. The last row stops following the system and shows all ten (#107).
- The button works in the system's high contrast mode. VS Code reads two other settings there. A choice was saved where VS Code did not look and nothing changed.
- The button does the same thing on every theme. Zacess Cream and Zacess Yellow on Black are now a pair, where a click on either used to open the list (#107).
- A message says when VS Code refuses to save the theme, such as when the settings file has an error. It used to fail without a word.
- About 100 colours the VS Code themes left to the editor are now set. Many of VS Code's own choices were too faint on our backgrounds, down to 1:1. They include suggested text, inline debug values, the tabs of a split editor without the focus, the light bulb, badges, input messages, Source Control labels, chart colours, Markdown alerts and the levels in log files.
- Unused code is no longer faded to about half strength. It keeps its full colour and a dashed line marks it. Suggested text is outlined for the same reason.
- Branch labels in the Source Control graph are readable. Their text used the normal text colour on a coloured fill, which was yellow on yellow in Zacess Yellow on Black.
- Search results are readable in the JetBrains IDEs, Obsidian, Zed, Alacritty, WezTerm and Ghostty. The themes left the text colour, the fill or both to the app. Each now sets a pair we measure. Zed keeps its syntax colours on top of the fill. The fill is as strong as every one of them allows.
- Tabs are readable in WezTerm, Emacs and Chrome, with private windows and windows without the focus included. The current tab is underlined as well as coloured in WezTerm and Emacs.
- Completion lists show where you are in Neovim, Helix and Emacs. The scrollbar was close to the colour of the list. The current row in Emacs is now bold and underlined on a fill of its own.
- Coloured text in Zellij plus the shortcuts and process details in btop reach 7:1 in Zacess Light and Zacess Cream.
- Zed takes its scrollbar, minimap, indent guides, changed lines and jump labels from the theme. They were left to Zed.
- Sublime Text draws its block caret, fold marks and the search marks beside the scrollbar in our colours. kitty does the same for its three kinds of mark.
- The Firefox themes set the hovered and pressed buttons, the line between tabs and the cards on a new tab. A focus colour that Firefox never read is gone.
- An update with `install.sh` or `install.ps1` that loses its connection leaves the installed theme as it was.
- `npm run check` now refuses a VS Code theme that leaves any of these out, fades unused code or puts a fill behind code that the syntax colours are not measured on. It measures the new pairs in the other editors, terminals and browsers too.

## [1.5.0] - 2026-12-23

### Added

- The design tokens can be installed from npm with `npm install zacess-tokens`. The README shows how to import each file. The release workflow publishes every new version through npm trusted publishing with provenance, so no npm token is stored.

### Fixed

- Search matches in VS Code are readable again in the five high contrast themes. VS Code selects the current match and draws its text in the selected text colour. Our opaque match fill hid the selection and left that text at 1.1:1 to 1.9:1. The fill is now transparent. The match shows on the selection block at 7.5:1 to 9:1 and keeps its border. `npm run check` now refuses an opaque match fill on a high contrast base (#104).

### Changed

- The token package is now called `zacess-tokens` instead of `@zacess/tokens` and is no longer private.

## [1.4.0] - 2026-12-15

### Added

- The private `@zacess/tokens` package provides the ten themes as CSS custom properties, Design Tokens JSON and typed JavaScript. We generate it from `palette/zacess.json` with the measured colour pairs and their contrast floors.
- Zellij themes for all ten Zacess themes in `editors/terminals/zellij/`, written by `scripts/build.mjs` in the component format Zellij 0.46 reads. Every text colour stays on a background the palette already measures. The focused pane's frame takes the accent and carries the session name, so focus shows as a word as well as a colour. `npm run check` measures every component and holds the terminal colours to the palette.
- `editors/terminals/zellij/low-vision.kdl`, an example Zellij configuration for low vision. It follows the system appearance with the two high contrast themes, draws a full heavy frame round every pane, keeps the key hints on screen and turns off the bell flash, hover highlights and pop-up tips.

### Changed

- CI and release checks use Design Token Kit 4.0.0 from the lockfile. We install it with scripts disabled and run the local validator offline.
- The independent audit is pinned at vscode-theme-audit 0.4.0. It now measures the text on an unfocused selection in a high contrast theme with the selected text colour, as VS Code draws it. The five high contrast themes pass that check, so their five exceptions are gone from `editors/vscode/.vscode-theme-audit.json`. That change moved no theme colours.
- The Zacess Warm Light selection now stands apart from the current line at 1.2:1 instead of 1.04:1, so a reader who cannot see the difference in hue can still see where a selection starts ([issue 100](https://github.com/zacesshq/themes/issues/100)). We darkened the background only selection from `#9dcffb` to `#90c1ed` and moved nine syntax colours so each keeps 4.5:1 on it and every pair a reader has to tell apart stays apart: function `#794b09` to `#4d3b0a`, type `#2f4b31` to `#315238`, property `#012e89` to `#06006b`, string `#064f51` to `#005555`, comment `#3f3c09` to `#2d2923`, attribute `#95370a` to `#7d1400`, added `#3a5f18` to `#2f5526`, removed `#6f050f` to `#6b010d` and changed `#074687` to `#013e7d`. Comments are now a warm grey and properties a deeper blue. The last exception is gone from `editors/vscode/.vscode-theme-audit.json`.

## [1.3.0] - 2026-12-07

### Added

- The VS Code extension has a status bar button. It names the current Zacess theme. A click switches between the light and the dark theme of the same pair. An arrow on each side steps to the previous or the next pair and keeps the side you are on. Yellow on Black and Cream have no partner, so a click on either opens the list of all ten themes. With any other theme the button reads "Zacess" and opens that list.
- Four commands in the Command Palette, under **Zacess Themes**: **Choose a Theme**, **Switch Between Light and Dark**, **Next Theme** and **Previous Theme**. The list previews each theme as you move through it and puts the old one back when you leave without choosing.
- Each part of the button has a spoken name and a tooltip that says what a click does. The arrows name the theme they lead to.
- While VS Code follows the system's colour mode, a choice is saved as the preferred light or dark theme and a message says when it will show. A workspace that sets its own theme gets a message too, since the choice cannot show there.
- `npm test` runs the extension's tests, which CI runs on every pull request.

### Changed

- The extension now runs code, so it starts once VS Code has finished loading. It works in the browser, in a remote window, in a virtual workspace and in a workspace that is not trusted. It reads and writes only the colour theme settings.

## [1.2.0] - 2026-12-06

### Added

- Two variables recolour an Obsidian theme from a CSS snippet: `--zacess-accent` and `--zacess-highlight`. Every place a theme draws its accent points at the first. The find match outline and the focused graph node point at the second, as do the cursor and the focus ring in the looks that already draw them in that colour. Each default is the theme's current colour, so nothing changes until a snippet sets one. Before this, recolouring a theme meant overriding about 60 variables. The idea came from a reader who needs high contrast but finds the default yellow straining ([discussion 17](https://github.com/orgs/zacesshq/discussions/17)).
- `editors/obsidian/README.md` has a guide with the snippet, what each variable covers and each look's defaults. Each of the five theme READMEs links to it.

### Changed

- `npm run check` resolves a variable that points at the accent or the highlight before it measures it, so every Obsidian pair is still measured on the colour it shows by default.

## [1.1.0] - 2026-12-06

### Fixed

- Colours a reader has to tell apart no longer look alike under colour vision deficiency. An independent audit of the VS Code themes with [vscode-theme-audit](https://github.com/mickaellherminez/vscode-theme-audit) 0.3.0 found 232 failures across the ten themes: 136 colours below their contrast floor and 96 pairs closer than 7 in CIEDE2000 in normal vision or under simulated protanopia, deuteranopia or tritanopia. All ten themes now pass with no failures. Each colour that moved keeps its theme's text floor on every surface, its hue family and as much of its strength as the pairs allow.
- Syntax and interface colours that moved, old to new:
  - Zacess Light: error `#810005` to `#6b0422`, keyword `#59029f` to `#030091`, control `#5e003c` to `#6b0243`, type `#003737` to `#014353`, parameter `#4c2300` to `#653931`, string `#004a0e` to `#264607` and number `#4c1b00` to `#431301`.
  - Zacess Dark: warning `#edc071` to `#e9b45a`, keyword `#d3bdff` to `#eac9fd`, control `#ffd2e6` to `#fbe0fd`, type `#03dedd` to `#23dfd0`, string `#1ee646` to `#92e118` and comment `#80c201` to `#8fc13c`.
  - Zacess Yellow on Black: error `#ffbeb5` to `#fab7af`, control `#0cedf6` to `#3df7fd`, function `#88c3ff` to `#90cbfe`, type `#e5c7ff` to `#c9a7d5`, parameter `#ffcca3` to `#f6c0a6`, string `#43f480` to `#7cfd8c` and number `#ffa77e` to `#f8a17a`.
  - Zacess Cream: error `#770004` to `#62031e`, control `#550036` to `#3b0849`, function `#004498` to `#3524cc`, parameter `#441f00` to `#522a24`, string `#00440c` to `#264002` and number `#451700` to `#3d0f00`.
  - Zacess High Contrast Dark: keyword `#f5c400` to `#f0f87f`, function `#8fd0ff` to `#b8c4fc`, type `#00f4e0` to `#28f6cb`, parameter `#ffcf9e` to `#febea7`, property `#c9a8ff` to `#c7a4fb`, string `#20fe34` to `#82f51d` and number `#ffb27a` to `#efa267`.
  - Zacess High Contrast Light: error `#8b0000` to `#8d0e3f`, keyword `#4b0091` to `#530091`, control `#8a0046` to `#8e004c`, function `#00347f` to `#00105d`, parameter `#6b3100` to `#6f352e`, string `#005518` to `#374e00`, number `#521e00` to `#4e1d00` and changed `#00307a` to `#002a74`.
  - Zacess Deep Contrast Dark: control `#ffabfd` to `#f9affa`, function `#ffdf5a` to `#ffed79`, number `#e19e00` to `#bfae31`, comment `#00c600` to `#97e008` and added `#00f000` to `#38f216`.
  - Zacess Deep Contrast Light: warning `#642600` to `#571b02`, control `#950094` to `#580083`, function `#824100` to `#7b3839`, property `#2e0078` to `#28017c`, string `#870000` to `#6e0116`, comment `#006108` to `#285d11`, added `#006108` to `#0b6023`, removed `#730000` to `#6c0902` and changed `#002ec2` to `#5c08b6`.
  - Zacess Warm Dark: error `#fca8a1` to `#f5a19e`, keyword `#f69d74` to `#fd9c3e`, control `#ffafc0` to `#fcafca`, function `#ffe8a1` to `#fefca8`, parameter `#ffd1ad` to `#fed6b1`, string `#abba6f` to `#a0bd77`, number `#ecb4d8` to `#d2bcef` and added `#94be7d` to `#8ec171`.
  - Zacess Warm Light: warning `#623d02` to `#6f470d`, keyword `#832a01` to `#901631`, control `#760244` to `#6d043e`, function `#744f01` to `#794b09`, type `#045247` to `#2f4b31`, parameter `#723902` to `#3f0f00`, property `#02318d` to `#012e89`, string `#04523a` to `#064f51`, number `#962b70` to `#630772`, comment `#625240` to `#3f3c09`, attribute `#8c4105` to `#95370a`, regex `#064045` to `#043d42`, added `#08651b` to `#3a5f18`, removed `#790411` to `#6f050f`, changed `#04488d` to `#074687` and the background only selection `#a0d2fe` to `#9dcffb`.
- The VS Code themes set about 60 colour keys they had left to VS Code's defaults, each from the palette: the six bracket pair colours, the test results, the merge editor's conflict marks, the symbol icons, the source control graph, the chat panel, the debug console, the exception label, the prominent, warning and error status bar items, the terminal's sticky scroll hover and the command centre.
- Selected text in a VS Code text field and in the debug console sits on a stronger block, so it keeps the selected text floor there. The editor's own selection is unchanged.

### Changed

- Zacess High Contrast Light and Zacess Deep Contrast Light no longer use the 4.5:1 terminal allowance. Every one of their 16 terminal colours keeps 7:1 or more, with the normal colours at about 9:1 and the bright forms at about 7:1. Zacess Light and Zacess Cream keep the allowance. Every terminal, btop and the VS Code and JetBrains terminals follow.
- Every editor, terminal and browser file, the previews, the store images and the five Obsidian screenshots are redrawn from the new palette. The tables in ACCESSIBILITY.md, `docs/contrast.md` and `docs/palette.md` carry the new measurements.

### Added

- `npm run audit` runs vscode-theme-audit 0.3.0 on the VS Code themes and CI fails on any failure. The build writes `editors/vscode/.vscode-theme-audit.json`, which sets two results aside with a reason each. The first is text on an unfocused selection in the five high contrast themes, where VS Code draws the selected text colour. The second is the selection against the current line in Zacess Warm Light, which differ by hue and not by lightness.
- ACCESSIBILITY.md has a section on the independent audit and names the Warm Light selection as a known limit in greyscale.

## [1.0.0] - 2026-11-08

### Added

- The Zacess Themes mark in `assets/` in light, dark, automatic and single colour versions, with a light and a dark lockup at the head of the README. A dark and a light banner and a 1280 by 640 social preview image sit beside them.
- The VS Code and JetBrains icons use the Zacess Themes mark. The stores show it from the next release.
- Every theme for Chrome and Firefox in `browsers/`, written by `npm run build` from the palette. Each colours the tab strip, toolbar, address bar and new tab page. The build refuses one whose text falls below its theme's text floor (7:1 or 4.5:1 in the Warm pair) on any of them. The high and deep contrast themes draw the tab strip in their border colour. The first eight are submitted to the Chrome Web Store and Firefox Add-ons. All ten are listed in the Chrome Web Store and on Firefox Add-ons. Microsoft Edge Add-ons does not accept themes, so Edge installs the Chrome versions.
- `npm run preview` draws a 1280 by 800 store image of each browser theme in `previews/browsers/`. `assets/` has the 128 pixel store icon and a 440 by 280 promotional tile.
- Each release attaches a Chrome zip and a Firefox zip of every browser theme.
- Zacess Warm Dark and Zacess Warm Light, a gentler pair for anyone who finds high contrast too intense, taking the family from eight themes to ten. Warm Dark is cream (`#e5d5b6`) on warm dark brown (`#211b17`) and Warm Light is dark brown (`#342410`) on warm paper (`#f4ead5`), each with earthy amber, rust, olive, teal, muted blue and rose. Both are generated for every target: VS Code, JetBrains, Obsidian (as the new Zacess Warm theme), Neovim, Zed, Sublime Text, Helix, Emacs, Eclipse, Xcode, every terminal, btop and the Chrome and Firefox browser themes, with matching previews and store images.
- A theme can set its own text floor with `textContrast` in the palette. The Warm pair sets 4.5:1 (WCAG AA) while the other eight keep the 7:1 in `rules.textContrast`. Every other check, from the colour vision pairs to the selection, cursor, current line, find match and diff floors, applies to the Warm pair unchanged. The contrast tables name the Warm floor beside the 7:1 one.
- Zacess Warm, a fifth Obsidian theme pairing Warm Light and Warm Dark, with its own folder in `editors/obsidian/zacess-warm/` and a read-only copy, `zacesshq/obsidian-theme-warm`, for `scripts/release.mjs` to update. The release workflow zips all five Obsidian themes.
- ACCESSIBILITY.md has a section on the gentler Warm pair and adds Warm Dark and Warm Light to every measured table.

### Changed

- The README and the Eclipse guide list the themes as live on the Eclipse Marketplace, with the update site as an alternative.
- The store descriptions in the VS Code manifest, the JetBrains plugin, the Zed extension and the Eclipse feature and update site describe ten themes, with the Warm pair at 4.5:1. The VS Code keywords include "warm".
- The README, CONTRIBUTING, `docs/`, the README in each editor folder, `install.sh` and `install.ps1` count ten themes and five Obsidian themes. The README says the iTerm2 Color Schemes collection carries the first eight.
- The pull request template asks that every text and syntax colour keeps its theme's floor, 7:1 or 4.5:1 in the Warm pair.
- The bug report form lists Terminal.app, WezTerm, Warp, btop, Chrome and Firefox, both Warm themes and a version placeholder of Zacess Themes 0.12.1. The readability form lists both Warm themes and Chrome or Firefox.
- SUPPORT.md links the store listings in the README in place of the old note that they were not live yet. It gives support@zacess.com for help with a theme or an install and for private readability reports, as does the readability form, with contact@zacess.com kept for anything else.

## [0.12.1] - 2026-11-05

### Fixed

- Errors and warnings no longer look alike under simulated colour vision deficiency. In Zacess Light, Dark, Cream, High Contrast Light and Deep Contrast Light the two colours were under 0.05 apart in tone and under 0.04 apart in OKLab under protanopia, deuteranopia or tritanopia (Machado 2009 at full severity), so a warning could pass for an error. On the four light themes the warning becomes a burnt orange, the most colourful shade that still meets 7:1. Zacess Dark keeps its hue and moves in lightness. Each is given with its lowest contrast on the background and the two surfaces: Zacess Light `#583600` to `#843800` (7.0:1), Zacess Dark `#ffd182` to `#edc071` (9.2:1), Zacess Cream `#513100` to `#803200` (7.0:1), Zacess High Contrast Light `#5a3a00` to `#4e1c00` (12.2:1) and Zacess Deep Contrast Light `#674100` to `#642600` (11.5:1). Every editor and terminal colour drawn from the warning follows it, as does the orange highlight tint in Obsidian.

### Added

- `npm run check` measures error and warning as a colour vision pair in every theme, held to the same tone step (0.05) and simulated OKLab distance (0.04) as the paired syntax tokens. A pair in the palette can name two interface colours with `"ui": true`.

## [0.12.0] - 2026-11-04

### Added

- The btop themes set the process list's paused, followed and banner rows (`proc_pause_bg`, `proc_follow_bg`, `proc_banner_bg`, `proc_banner_fg`, `followed_bg` and `followed_fg`), which newer btop releases read. Each takes a palette background the main text keeps at 9:1 or better. The three differ in hue from one another and from the selected row.

## [0.11.0] - 2026-11-04

### Fixed

- The Obsidian themes pass the theme directory's lint. Each manifest names Obsidian 1.5.0 as its lowest version, so the lint no longer checks the stylesheet against an old Obsidian and reports `text-decoration` as partly supported. The reduced-motion rule wins on specificity alone (its selector carries an id, which outranks every animation and transition rule in Obsidian's own stylesheet) instead of `!important`, which the lint refuses. `npm run check` now fails on any `!important` in an Obsidian theme and on any other lowest version.
- `scripts/release.mjs` attaches the workflow's built files to a GitHub release that exists already, uploading only the files the release lacks, where it skipped the release altogether and left one made from the tag with no files. A dry run says how many of the built files are attached and which it would upload.

## [0.10.0] - 2026-11-04

### Fixed

- The Obsidian themes paint the workspace chrome (the ribbon, both sidebars, the tab bars, the vault profile, the status bar and the title bar) in each mode's own colours with rules that outrank a body class left behind by another theme's plugin or an old setting, so light mode no longer shows dark sidebars where such a class is present. The variable blocks carry the same precedence.
- The graph view draws every node in a palette colour: notes in the outline colour, the open note in the find match outline colour, tags in the added colour, attachments in the warning colour and unresolved notes in the text colour. Nodes were the muted grey before.

## [0.9.0] - 2026-11-03

### Changed

- Obsidian ships as four community themes instead of one theme with a plugin option: Zacess (Light and Dark), Zacess Cream (Cream and Yellow on Black), Zacess High Contrast and Zacess Deep Contrast, each following Obsidian's own base colour scheme setting between its light and dark look. The Style Settings plugin is no longer needed. Each theme has its own folder under `editors/obsidian/` and its own read-only copy: zacesshq/obsidian-theme, obsidian-theme-cream, obsidian-theme-high-contrast and obsidian-theme-deep-contrast.
- The Obsidian themes cover every surface Obsidian draws, where they covered tags, checkboxes, hover states and search before: headings, links, lists, quotes, rules, code in reading and editing view, tables, embeds, properties, footnotes, every callout type, the file explorer and every other tree, tabs, the ribbon, dividers, the status bar, the title bar, menus, the command palette and every other prompt, suggestions, modals, settings, notices, tooltips, inputs, toggles, sliders, pills, the graph view, canvas, Bases table, card and kanban views, the PDF viewer, Sync avatars and Mermaid diagrams. Every colour is a palette colour and the six named highlight colours are measured tints of one.
- Colour is never the only signal in Obsidian: the active tab, the open file, a selected row and a selected suggestion carry a bar in the focus colour, a highlight is underlined in the find match outline colour, callouts keep their icon and a thicker start edge, inputs and buttons have a real border and every control shows a focus ring.
- Community files follow the [AI policy](https://github.com/zacesshq/.github/blob/main/AI_POLICY.md): pull requests declare AI use and issue forms ask whether AI helped. Security reports go to security@zacess.com.
- Routine tidy-up.

### Added

- `npm run check` reads every Obsidian theme's light and dark blocks back out of its stylesheet and measures every text colour at 7:1 on every fill it can sit on, secondary text at 4.5:1 over a selection or a hovered row and every border, outline, icon and mark at 3:1. It also proves both blocks of every theme set the same variables and that every variable a block refers to is set.
- `scripts/screenshot/`: a mock of an Obsidian window drawn from each theme's variables and a Playwright script that renders it as the theme's `screenshot.png`, light look on the left and dark look on the right, so the directory screenshots follow the palette.
- `scripts/release.mjs` updates all four Obsidian copies, copying each theme's README, screenshot and licence with the generated files. The release workflow attaches one zip per Obsidian theme.

## [0.8.0] - 2026-11-01

### Added

- `install.ps1` installs the btop themes on Windows: set `$env:ZACESS_THEMES_APP` to `btop` and it finds btop4win (winget installs included) and copies the eight themes into the `themes` folder beside it. Windows Terminal stays the default. `npm run check` now proves the PowerShell installer lists every theme too.

## [0.7.0] - 2026-11-01

### Added

- btop themes: all eight Zacess themes for the btop system monitor (btop4win on Windows) in `editors/terminals/btop/`, written by `scripts/build.mjs` from the palette. Every text slot is the terminal text, the muted text or a terminal colour, so btop keeps the terminal contrast. The four boxes keep their own colours as well as their titles. `install.sh` copies them with `bash -s -- btop` and `npm run check` measures the selected row.

## [0.6.1] - 2026-10-29

### Changed

- The README is a short front page: the themes, their previews, a one-line install for each app that links to its own guide and the terminal installer. The contrast summary and floors moved to `docs/contrast.md`, the pipeline and layout to `docs/how-it-works.md` and the shell colour settings to `docs/shell-colours.md`. `scripts/build.mjs` writes the contrast summary into `docs/contrast.md`.

### Added

- `docs/palette.md`, a table of every syntax role with its font style and its colour in all eight themes, written by `scripts/build.mjs` from the palette.
- `docs/recommended-settings.md`: following the system light and dark setting in VS Code, Zed, the JetBrains IDEs, Ghostty and Obsidian. It also lists the minimum contrast setting in each terminal that has one.

## [0.6.0] - 2026-10-28

### Changed

- The current line is a visible band in all eight themes. It sat at about 1.1:1 on the background, so the line the cursor was on could be lost. It now sits at 1.3:1 to 1.4:1 in a neutral or calm tint from each theme's palette: Zacess Light `#d6dde8`, Dark `#2f2f2f`, Yellow on Black `#262626`, Cream `#c8dadd`, High Contrast Dark `#262626`, High Contrast Light `#c3e5fe`, Deep Contrast Dark `#262626` and Deep Contrast Light `#c8debd`. Plain text, the active line number and the cursor keep 7:1 over it and every syntax colour keeps 4.5:1 or more.
- The find match is stronger in the dark themes so it stays apart from the new current line: Zacess Dark `#4d4000`, Yellow on Black `#4b3a00`, High Contrast Dark `#493900` and Deep Contrast Dark `#453800`. Plain text keeps 9:1 or more over it and every syntax colour 4.5:1 or more.
- Other find matches, the word under the cursor and a matched bracket are outlined or underlined with no fill in VS Code, the JetBrains IDEs, Neovim, Helix, Emacs and Obsidian, so they never hide a character or pass for the current match or a selection. Zed, which cannot draw an outline there, fills them in the calm selected row colour.
- Zacess Yellow on Black draws terminal text in its yellow `#ffeb3b` (17.1:1 on black) instead of white, matching its editor. The cursor stays yellow.
- Zacess Yellow on Black marks the word under the cursor with a dashed underline in Neovim and a dotted one in the JetBrains IDEs, set by the new optional `wordOutline` in the palette, so it no longer relies on colour alone to stand apart from the outlined find matches. VS Code and Zed offer no line style there, so they keep the solid outline.
- Bold text in Terminal.app keeps its colour and Alacritty's dim text keeps the normal colours.

### Added

- Terminal.app, Warp and WezTerm themes for all eight themes in `editors/terminals`. Terminal.app and WezTerm carry the cursor and WezTerm the selection block and the character under the cursor too.
- `install.sh`, which finds the terminal it runs in (Terminal.app, iTerm2, Ghostty, kitty, WezTerm, Warp, Alacritty or Windows Terminal), copies all eight themes to the folder that terminal reads and prints the one step that turns one on. It never edits a configuration file. `install.ps1` does the same for Windows Terminal through its settings fragments.
- The README has a table of every terminal with its file, where it goes and how to turn it on, plus zsh-syntax-highlighting and fish settings that use the ANSI colour names so command colours follow the active theme.
- Diff marks beside changed lines: the diff borders, overview ruler and gutter colours in VS Code, the gitsigns, mini.diff and vim-signify sign groups in Neovim, the `version_control` colours in Zed and the `diff-indicator` and `diff-hl` faces in Emacs.
- `rules.signalContrast` (1.3:1) and `rules.signalTextContrast` (4.5:1) in the palette. `npm run check` measures the current line band, every syntax colour over it, the cursor and the character under it in the editors and the terminals and the OKLab distance from the cursor to both selections, the current line and the find match. It reads the cursor, current line, find match, outlines, diff marks and the 16 terminal colours back out of every generated file and fails a highlight that should be an outline but has a fill. ACCESSIBILITY.md has a new Where you are section with every measurement.
- An optional `ui.matchOutline` in the palette for a theme whose accent is also its find match outline. Zacess High Contrast Dark outlines a written word and a matched bracket in light blue `#8fd0ff` so they never look like another find match.
- `terminal.nearText` in the palette lists the ANSI slots allowed to sit close to the terminal text in tone. Zacess Yellow on Black lists its bright red, green, yellow and magenta there.
- CI runs ShellCheck on the installer.

## [0.5.0] - 2026-10-28

### Changed

- Selected text is now easy to find in all eight themes. In the dark themes the old selection sat at only 1.2:1 to 1.4:1 on the background and in the light themes at about 1.1:1, so a selection could pass for the background. Each theme now has a selection block in a colour from its own palette with every selected character in one text colour, the way a terminal draws a selection: Zacess Light `#ffffff` on blue `#0150b2`, Dark `#121212` on sky blue `#4fbdff`, Yellow on Black `#000000` on cyan `#09bcc4`, Cream `#fdf6e3` on purple `#7401ca`, High Contrast Dark `#000000` on violet `#bf96ff`, High Contrast Light `#ffffff` on teal `#015f5e`, Deep Contrast Dark `#000000` on magenta `#ff70ff` and Deep Contrast Light `#ffffff` on magenta `#990098`. The text keeps 7.4:1 to 9:1 on the block and the block sits at 7.4:1 to 9:1 on the background.
- The block is used wherever a theme can set the colour of selected text: iTerm2, Ghostty, kitty, Alacritty, Windows Terminal, the VS Code terminal, the VS Code editor in the five high contrast themes, the JetBrains editor, console, terminal and text fields, the Eclipse editors and Terminal view, Sublime Text, Helix, Neovim in every buffer and Emacs.
- Where selected text keeps its own colour (the VS Code editor in Zacess Light, Dark and Cream, text fields in VS Code, Zed, Obsidian and Xcode) the selection is a fill in the same hue, as strong as the floors allow: 1.5:1 to 2.1:1 on the background with every syntax colour, muted text and link at 4.5:1 or more over it and plain text at 7:1.
- Selected rows in lists, trees, menus and completion popups keep their colours, now named `ui.listSelection` in the palette.

### Added

- `ui.selectionStrong`, `ui.selectionForeground` and `ui.listSelection` in the palette, with `rules.selectionContrast` (4.5:1) and `rules.selectionDistance` (0.08). `npm run check` measures both selections, the black or white text Windows Terminal draws on a selection and each selection's OKLab distance from the background, the current line, a find match and both diff backgrounds. It also reads the selection back out of every generated file. ACCESSIBILITY.md has a new Selection section with every measurement.
- Selection keys the themes did not set before: `terminal.selectionForeground`, `terminal.inactiveSelectionBackground`, `minimap.selectionHighlight`, `minimap.selectionOccurrenceHighlight` and `editorOverviewRuler.selectionHighlightForeground` in VS Code, `SELECTION_BACKGROUND_INACTIVE` and the text field selection colours in the JetBrains IDEs and `selection_foreground` with `inactive_selection_foreground` in Sublime Text.

## [0.4.0] - 2026-10-22

### Added

- The release workflow tells zacess.com about each new version through a `themes-release` repository dispatch, so the website rebuilds its themes page from the new palette straight away. It needs the `SITE_DISPATCH_TOKEN` secret and is skipped without it.
- Xcode themes in `editors/xcode`, one `.xccolortheme` per theme, copied into `~/Library/Developer/Xcode/UserData/FontAndColorThemes` and imported with Import Classic Theme under Settings, Themes in Xcode 27 or chosen there directly in Xcode 26 and earlier. Each sets the colour and font of every Xcode syntax type, the editor background, cursor, selection, current line, invisible characters and the debugger's current line, the console, rendered documentation and the scroll bar marks. Keywords are bold, comments italic and documentation tags bold italic. Every key was confirmed against the themes Xcode 27.1 ships.
- `npm run check` parses the Xcode themes, refuses any key Xcode's own themes do not use and proves every colour in them comes from the palette.
- An Eclipse plugin, `com.zacess.themes.eclipse`, that adds the eight themes to **General**, **Appearance**, **Theme**, installed from the update site at https://zacesshq.github.io/themes/eclipse/. Each theme builds on Eclipse's Light or Dark window and sets the same editor and Terminal colours as its `.epf` file, plus the Console's background, output, error and input colours. `scripts/build.mjs` writes the plugin, the feature and the update site build from the palette.
- The Eclipse update site shows a short install page to anyone opening its address in a browser. The Pages root forwards to the repository.
- Zacess Themes is listed on the Eclipse Marketplace (https://marketplace.eclipse.org/content/zacess-themes-0), linked from the README and the Eclipse guide.
- A workflow that builds the update site with Maven and Tycho and publishes it to GitHub Pages on each release. A CI job builds it on every pull request.

### Fixed

- JetBrains IDEs now apply each theme's editor colours. In IntelliJ IDEA 2026.2 the editor kept the default scheme because the scheme files used an extension the IDE no longer loads. The schemes now ship as `.xml` files.

## [0.3.0] - 2026-10-21

### Added

- Zacess Deep Contrast Dark: white on pure black with deep, fully saturated syntax colours, cyan frames and yellow focus outlines and find boxes, for low vision. Keywords, comments and numbers sit at 9:1 on the background and paired tokens step up in lightness from there.
- Zacess Deep Contrast Light: black on pure white with vivid deep syntax colours, navy frames and red focus outlines and find boxes, for low vision. Syntax colours sit between 7.7:1 and 15:1 so they stay vivid, with a faint blue selection every token keeps 7:1 over.
- Both Deep Contrast themes for every editor and terminal: VS Code, the JetBrains IDEs, Obsidian, Neovim, Zed, Sublime Text, Helix, Emacs, Eclipse, iTerm2, Alacritty, kitty, Ghostty and Windows Terminal.
- Eclipse preference files in `editors/eclipse`, one `.epf` per theme, imported with File, Import, Preferences. Each sets the Java editor's syntax colours and font styles, Javadoc and task tags, Java semantic highlighting, the properties file editor and the shared text editor colours: background, text, selection, current line, line numbers, links, marked occurrences, search results, problem underlines and quick diff marks, plus the Terminal view's 16 colours, text, background and selection. Marked occurrences and search results are boxed in the find match border colour. Every key was confirmed against Eclipse 4.41.
- `npm run check` parses the Eclipse files, proves every colour in them comes from the palette and refuses an export root line, which would clear a user's other preferences on import.

### Changed

- The syntax and terminal colours of every theme are now fully saturated at unchanged contrast. Each coloured token, ANSI colour, link and error colour has its OKLab chroma raised to the edge of the sRGB gamut while its luminance and hue stay fixed, so every contrast ratio is exactly as before. Text and the black, white and grey terminal slots stay neutral. `scripts/saturate.mjs` applies the change to the palette and can be run again safely.
- Comments have a real colour instead of grey in Zacess Light, Dark, Yellow on Black, Cream, High Contrast Dark and High Contrast Light: in each theme the hue furthest from every other syntax colour, in normal vision and under simulated protanopia, deuteranopia and tritanopia, fully saturated and still at 7:1 or more on every text surface. Comments stay italic.
- The coloured terminal slots in the four light themes (ANSI 1 to 6 and 9 to 14) use the 4.5:1 terminal allowance so they stay vivid instead of reading as black, with each bright colour a step lighter than its normal form. Their black, white and grey slots keep 7:1 and every code colour keeps 7:1 or more.
- Zacess Deep Contrast Light keeps its terminal green, yellow, bright green and bright yellow at 4.5:1, the documented `rules.ansiFloor` allowance, because at 7:1 they read as black on white. ACCESSIBILITY.md lists them.
- The release workflow only builds, publishes to the stores and keeps the built files as a workflow artifact. A maintainer then runs `scripts/release.mjs`, which creates the GitHub release and updates zacesshq/obsidian-theme and zacesshq/zacess.nvim with signed commits, signed annotated tags and releases. CONTRIBUTING.md describes the steps.

## [0.2.1] - 2026-10-19

### Fixed

- The JetBrains Marketplace listing shows these update notes: the plugin build takes its change notes from this changelog's section for the version. A version with no section fails the build.
- The releases in zacesshq/obsidian-theme and zacesshq/zacess.nvim carry this changelog's section as their notes instead of a single line.

### Changed

- Includes the two high contrast themes from 0.2.0, Zacess High Contrast Dark and Zacess High Contrast Light, for every editor and terminal.

## [0.2.0] - 2026-10-19

### Added

- Zacess High Contrast Dark: white on pure black with strong grey borders, a yellow accent and a yellow focus ring, for the highest contrast on a dark screen. Every syntax colour keeps 10.5:1 or more on the background.
- Zacess High Contrast Light: black on pure white with strong dark borders and deep blue focus outlines, for the highest contrast on a light screen. Every syntax colour keeps 9:1 or more on the background.
- Both themes ship for every editor and terminal: VS Code (on the high contrast bases), the JetBrains IDEs, Obsidian (through the Style Settings contrast option), Neovim, Zed, Sublime Text, Helix, Emacs, iTerm2, Alacritty, kitty, Ghostty and Windows Terminal, with previews and issue form options.

### Changed

- Every install guide, store description and issue form names all six themes.
- zacess.nvim is listed in awesome-neovim, so the README and the Neovim guide link to the listing.
- Releases publish to the VS Code Marketplace through a Microsoft Entra identity that trusts this repository's `release` environment, so no Marketplace access token is stored. A manual workflow checks the identity's publish rights.
- Releases publish to Open VSX through trusted publishing: the registry accepts this repository's release workflow directly, so no Open VSX access token is stored as a secret.
- Zacess Themes is on the JetBrains Marketplace, so the JetBrains install guides install from there first. The plugin zip on each release stays available for offline installs.
- Zacess Themes is in the Zed extension store, so the Zed install guides point there first. The dev extension and the copied theme file stay as ways to try unreleased changes.

## [0.1.5] - 2026-10-14

### Changed

- ANSI black in Zacess Dark and Zacess Yellow on Black is a mid grey (`#a3a3a3`) instead of a near black, so text a program prints in black stays readable at 7:1 or more. Bright black moves to `#c8c8c8` so the two stay apart. Every one of the 16 terminal colours in every theme is now measured as text on the background, with no exceptions, which lets terminal theme catalogues grade all four themes AAA.
- The install guides note that the four themes are in the iTerm2 Color Schemes collection, which Ghostty, WezTerm and other terminals draw from.

## [0.1.4] - 2026-10-14

### Added

- Sublime Text colour schemes in `editors/sublime`, one `.sublime-color-scheme` per theme. Each names the palette colours as variables, sets the editor colours and maps the same TextMate scopes as the VS Code themes, with bold, italic and underline from the palette's font styles.
- Helix themes in `editors/helix/themes`, one per theme, with a `[palette]` table and the interface, diagnostic, diff, Markdown and syntax scopes. Font styles map to Helix modifiers and underlines.
- Emacs themes in `editors/emacs`, one `deftheme` file per theme, covering the default, region, current line, line number, mode line, search, parenthesis, diff, Flymake and Flycheck faces, every `font-lock` face and the 16 `ansi-color` faces. Each file adds its folder to `custom-theme-load-path` when loaded.
- `npm run check` parses the new files: the Sublime Text schemes as JSON, the Helix themes as TOML and the Emacs themes by their brackets. It also proves that every colour, variable and palette name they use comes from the palette.
- Each release attaches `zacess-sublime-<version>.zip`, `zacess-helix-<version>.zip` and `zacess-emacs-<version>.zip`.
- Each release updates two read-only copies with a matching release in each: [zacesshq/obsidian-theme](https://github.com/zacesshq/obsidian-theme) for the Obsidian community directory and [zacesshq/zacess.nvim](https://github.com/zacesshq/zacess.nvim) for Neovim plugin managers.

### Changed

- The install guides link the [Obsidian community directory](https://community.obsidian.md/themes/zacess) listing and install Neovim from `zacesshq/zacess.nvim`.

## [0.1.3] - 2026-10-14

### Changed

- The install guides link the VS Code Marketplace, Open VSX and JetBrains Marketplace listings. The VS Code guide installs by extension ID instead of a downloaded file. The release files stay available for offline installs.

## [0.1.2] - 2026-10-14

### Changed

- Fewer greens in Zacess Yellow on Black: types and classes are lavender (`#e5c7ff`) instead of light green in VS Code, the JetBrains IDEs, Zed and Neovim, so strings are the only green in code.
- Zacess Yellow on Black in VS Code draws inline code in white, for example in Markdown previews, hovers, settings and extension pages, instead of the string green.
- A new optional `code` palette role sets the inline code colour. A theme without it keeps the string colour.

## [0.1.1] - 2026-10-14

### Changed

- Calmer borders in Zacess Yellow on Black: the borders, dividers and outlines that only separate areas are a neutral grey (`#7a7a7a`, 4.8:1 on black) in VS Code, the JetBrains IDEs, Obsidian, Zed, Neovim and kitty. Yellow stays for focus, the active tab, selections, buttons and badges, which now share that one yellow accent.
- Zacess Yellow on Black terminals draw their default text in white with a yellow cursor, so yellow and other light ANSI output no longer blends into normal text. ANSI white is `#d9d9d9` so it stays distinct from the default text. This covers VS Code, the JetBrains console, Zed, iTerm2, Alacritty, kitty, Ghostty and Windows Terminal.
- Calmer chrome in Zacess Cream: the side bar, activity bar, title bar, status bar and tabs use a quieter warm neutral, while the editor, the terminal and reading surfaces keep the cream `#fdf6e3`.
- A new `borderActive` palette role for focus and active borders, so each theme keeps one accent for focus and active states.
- The checks hold every border and divider role, focus and active borders and every border, outline and separator key in the generated VS Code themes to 3:1 on each surface they divide, require every ANSI colour to stay distinct from the terminal's default text and require every fallback sensitive VS Code key to be set with its text at 7:1.

### Fixed

- Zacess Cream in VS Code now builds on the normal light base instead of the high contrast light one. Every theme now sets the inline code, code block, quote, separator, hover, notification, quick input, menu, list, input, dropdown, badge, button and keybinding colours itself. Inline code in Markdown previews and extension pages, which showed dark green on navy in Cream, is readable again.

## [0.1.0] - 2026-10-14

### Added

- Four themes matching the Zacess reader's contrast themes: Zacess Light, Zacess Dark, Zacess Yellow on Black for low vision and Zacess Cream for dyslexia friendly reading.
- One palette in `palette/zacess.json` with a JSON schema, holding the interface, syntax and terminal colours of every theme, the font style of each token and the floors the checks enforce.
- A generator that writes a VS Code extension, a JetBrains theme plugin with editor colour schemes, an Obsidian theme with Style Settings options, Neovim colour schemes, a Zed theme extension and iTerm2, Alacritty, kitty, Ghostty and Windows Terminal themes.
- Checks that hold every text and syntax colour to 7:1 contrast on the background, the selection, the current line and the diff backgrounds, test paired tokens for tone and under simulated protanopia, deuteranopia and tritanopia and parse every generated file.
- SVG previews drawn as real text and the data for the themes page on the Zacess website.
- CI that runs the checks, proves the committed files are current, packages the VS Code extension and builds the JetBrains plugin. A release workflow that attaches the `.vsix`, the JetBrains zip and an Obsidian zip to each GitHub release and publishes to each marketplace once its token is set.

[Unreleased]: https://github.com/zacesshq/themes/compare/v1.6.1...HEAD
[1.6.1]: https://github.com/zacesshq/themes/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/zacesshq/themes/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/zacesshq/themes/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/zacesshq/themes/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/zacesshq/themes/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/zacesshq/themes/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/zacesshq/themes/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/zacesshq/themes/compare/v0.12.1...v1.0.0
[0.12.1]: https://github.com/zacesshq/themes/compare/v0.12.0...v0.12.1
[0.12.0]: https://github.com/zacesshq/themes/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/zacesshq/themes/compare/v0.10.0...v0.11.0
[0.10.0]: https://github.com/zacesshq/themes/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/zacesshq/themes/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/zacesshq/themes/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/zacesshq/themes/compare/v0.6.1...v0.7.0
[0.6.1]: https://github.com/zacesshq/themes/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/zacesshq/themes/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/zacesshq/themes/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/zacesshq/themes/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/zacesshq/themes/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/zacesshq/themes/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/zacesshq/themes/compare/v0.1.5...v0.2.0
[0.1.5]: https://github.com/zacesshq/themes/compare/v0.1.4...v0.1.5
[0.1.4]: https://github.com/zacesshq/themes/compare/v0.1.3...v0.1.4
[0.1.3]: https://github.com/zacesshq/themes/compare/v0.1.2...v0.1.3
[0.1.2]: https://github.com/zacesshq/themes/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/zacesshq/themes/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/zacesshq/themes/releases/tag/v0.1.0
