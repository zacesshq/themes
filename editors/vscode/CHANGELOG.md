# Changelog

All notable changes to the Zacess Themes extension are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.6.1] - 2026-12-31

### Fixed

- Changed lines keep their text in VS Code's diff view in Zacess High Contrast Light and Dark, Deep Contrast Light and Dark and Yellow on Black. With `editor.experimentalGpuAcceleration` on, VS Code drew the coloured fill over the code. These five themes now mark a changed line with its dashed outline, its sign and the coloured gutter. The fill behind the code is gone (#109).

## [1.6.0] - 2026-12-23

### Fixed

- The status bar button works while VS Code follows the system. Choosing a theme for the other side used to save it and show nothing. A click now lists only the themes that can show. The last row stops following the system and shows all ten (#107).
- The button works in the system's high contrast mode. VS Code reads two other settings there. A choice was saved where VS Code did not look and nothing changed.
- The button does the same thing on every theme. Zacess Cream and Zacess Yellow on Black are now a pair, where a click on either used to open the list (#107).
- A message says when VS Code refuses to save the theme, such as when the settings file has an error. It used to fail without a word.
- About 100 colours the themes left to VS Code are now set. Many of its own choices were too faint on our backgrounds, down to 1:1. They include suggested text, inline debug values, the tabs of a split editor without the focus, the light bulb, badges, input messages, Source Control labels, chart colours, Markdown alerts and the levels in log files.
- Unused code is no longer faded to about half strength. It keeps its full colour and a dashed line marks it. Suggested text is outlined for the same reason.
- Branch labels in the Source Control graph are readable. Their text used the normal text colour on a coloured fill, which was yellow on yellow in Zacess Yellow on Black.

## [1.5.0] - 2026-12-23

### Fixed

- Search matches are readable in Zacess High Contrast Light and Dark, Deep Contrast Light and Dark and Yellow on Black. The current match now shows the selection colour with its text in the selected text colour at 7.5:1 or more. It keeps its outline (#104).

## [1.4.0] - 2026-12-15

### Changed

- The themes are checked against vscode-theme-audit 0.4.0. The five high contrast themes now pass the check on text in an unfocused selection with no exception.
- The Zacess Warm Light selection is darker, so it stands apart from the current line by lightness as well as hue. Nine syntax colours moved with it to stay readable: comments are now a warm grey, properties a deeper blue and functions a darker olive. The other nine themes keep their colours.

## [1.3.0] - 2026-12-07

### Added

- A status bar button that names the current Zacess theme. A click switches between the light and the dark theme of the same pair. An arrow on each side steps to the previous or the next pair and keeps the side you are on. Yellow on Black and Cream have no partner, so a click on either opens the list of all ten themes.
- Four commands under **Zacess Themes** in the Command Palette: **Choose a Theme**, **Switch Between Light and Dark**, **Next Theme** and **Previous Theme**. The list previews each theme as you move through it.
- Every part of the button has a spoken name and a tooltip that says what a click does.

### Changed

- The extension now runs a small amount of code for the button. It reads and writes only the colour theme settings and works in the browser and in a workspace that is not trusted.

## [1.2.0] - 2026-12-06

### Added

- The repository's Obsidian themes gain two variables for recolouring the accent and the highlight. The VS Code themes are unchanged.

## [1.1.0] - 2026-12-06

### Fixed

- Colours a reader has to tell apart no longer look alike under colour vision deficiency. An independent audit with vscode-theme-audit 0.3.0 found colours below their contrast floor and pairs that sat too close in normal vision or under simulated protanopia, deuteranopia or tritanopia. All ten themes now pass it with no failures. Each colour that moved keeps its theme's text floor, its hue family and as much of its strength as the pairs allow.
- About 60 colour keys that fell back to VS Code's defaults are now set by the themes: the bracket pair colours, test results, merge conflict marks, symbol icons, the source control graph, the chat panel, the debug console and the prominent, warning and error status bar items.
- Selected text in a text field and in the debug console sits on a stronger block. The editor's own selection is unchanged.

### Changed

- Zacess High Contrast Light and Zacess Deep Contrast Light hold all 16 terminal colours to 7:1 or more. Zacess Light and Zacess Cream keep the 4.5:1 terminal allowance for their coloured slots.

## [1.0.0] - 2026-11-08

### Added

- Zacess Warm Dark and Zacess Warm Light, a gentler pair for anyone who finds high contrast too intense: cream on warm dark brown and dark brown on warm paper, with earthy amber, rust, olive and teal. Every text and syntax colour keeps at least 4.5:1 (WCAG AA), while the other eight themes keep 7:1. The colour vision, selection, current line and find match checks apply to them unchanged.

## [0.12.1] - 2026-11-05

### Fixed

- Errors and warnings no longer look alike under colour vision deficiency. On Zacess Light, Cream, High Contrast Light and Deep Contrast Light the warning becomes a burnt orange, the most colourful shade that still meets 7:1. Zacess Dark keeps its hue and moves in lightness.

## [0.12.0] - 2026-11-04

### Added

- The repository's btop themes set the process list's paused, followed and banner rows. The VS Code themes are unchanged.

## [0.11.0] - 2026-11-04

### Fixed

- The repository's Obsidian themes pass the theme directory's lint and its release script attaches files to an existing release. The VS Code themes are unchanged.

## [0.10.0] - 2026-11-04

### Fixed

- The repository's Obsidian themes keep their chrome colours in light mode and colour the graph view. The VS Code themes are unchanged.

## [0.9.0] - 2026-11-03

### Changed

- The repository's Obsidian theme is now four themes that cover every Obsidian surface. The VS Code themes are unchanged.

## [0.8.0] - 2026-11-01

### Added

- The Windows installer in the repository now also installs the btop themes. The VS Code themes are unchanged.

## [0.7.0] - 2026-11-01

### Added

- The repository now also carries the eight themes for the btop system monitor. The VS Code themes are unchanged.

## [0.6.1] - 2026-10-29

### Changed

- The README is a short front page with an install line for each editor. The full contrast summary, the palette and the recommended settings, including following the system light and dark setting and the terminal minimum contrast, are in the repository's `docs` folder.

## [0.6.0] - 2026-10-28

### Changed

- The current line is a visible band in all eight themes, at 1.3:1 to 1.4:1 on the background, with plain text at 7:1 and every syntax colour at 4.5:1 or more over it.
- The find match is stronger in Zacess Dark, Yellow on Black, High Contrast Dark and Deep Contrast Dark, so it stays apart from the current line.
- Zacess Yellow on Black draws terminal text in its yellow instead of white.

### Added

- Diff lines carry a border and an overview ruler mark as well as their fill. The gutter marks added, changed and removed lines in every theme: `diffEditor.insertedTextBorder`, `diffEditor.removedTextBorder`, `diffEditorGutter.insertedLineBackground`, `diffEditorGutter.removedLineBackground`, `diffEditorOverview.insertedForeground`, `diffEditorOverview.removedForeground` and `editorOverviewRuler.addedForeground`, `modifiedForeground` and `deletedForeground`.
- `editor.wordHighlightTextBackground` and `editor.wordHighlightTextBorder`, overview ruler marks for the word under the cursor and a matched bracket and `terminalCursor.background`, so the character under the terminal cursor keeps 7:1.

## [0.5.0] - 2026-10-28

### Changed

- Selected text stands out in every theme. In the five high contrast themes the editor draws a selection as a bold block with every selected character in one colour at 7:1 or more. In Zacess Light, Dark and Cream the editor keeps each token's colour inside a selection, so the selection is a fill in the theme's own hue with every token at 4.5:1 or more over it. The terminal draws the block in all eight themes.
- Selected rows in lists, trees, menus and completion popups keep their calmer colour, with every text and syntax colour at 7:1 over it.

### Added

- `terminal.selectionForeground`, `terminal.inactiveSelectionBackground`, `minimap.selectionHighlight`, `minimap.selectionOccurrenceHighlight` and `editorOverviewRuler.selectionHighlightForeground`, which the themes did not set before.

## [0.4.0] - 2026-10-22

### Changed

- Released alongside new Xcode themes, an Eclipse plugin and a fix for the JetBrains editor colours. The VS Code themes are unchanged.

## [0.3.0] - 2026-10-21

### Added

- Zacess Deep Contrast Dark and Zacess Deep Contrast Light: deep, fully saturated syntax colours on pure black and pure white, with yellow and red focus outlines, for low vision.

### Changed

- Every theme's syntax and terminal colours are now fully saturated at unchanged contrast.
- Comments have their own colour instead of grey in the six original themes, still at 7:1 or more and italic.
- The light themes' coloured terminal slots use the 4.5:1 terminal allowance so they stay vivid. Every code colour keeps 7:1 or more.

## [0.2.1] - 2026-10-19

### Fixed

- The JetBrains Marketplace listing shows update notes, as the VS Code Marketplace and Open VSX already do. No changes to the VS Code themes.

### Changed

- Includes the two high contrast themes from 0.2.0, Zacess High Contrast Dark and Zacess High Contrast Light.

## [0.2.0] - 2026-10-19

### Added

- Zacess High Contrast Dark: white on pure black with a yellow accent and focus ring, built on VS Code's high contrast dark base.
- Zacess High Contrast Light: black on pure white with deep blue focus outlines, built on VS Code's high contrast light base.

## [0.1.5] - 2026-10-14

### Changed

- In Zacess Dark and Zacess Yellow on Black, the integrated terminal's ANSI black is a readable mid grey, so text printed in black no longer disappears.

## [0.1.4] - 2026-10-14

### Changed

- No changes to the VS Code themes. This release adds Sublime Text, Helix and Emacs versions in the [zacesshq/themes](https://github.com/zacesshq/themes) repository.

## [0.1.3] - 2026-10-14

### Changed

- The extension page links the VS Code Marketplace and Open VSX listings and explains installing from the Extensions view.

## [0.1.2] - 2026-10-14

### Changed

- Zacess Yellow on Black draws types and classes in lavender instead of light green, so strings are the only green in code.
- Zacess Yellow on Black draws inline code in white in Markdown previews, hovers, settings and extension pages.

## [0.1.1] - 2026-10-14

### Changed

- Zacess Yellow on Black draws the borders, dividers and outlines that only separate areas in a neutral grey, including `contrastBorder`. Yellow stays for focus (`focusBorder` and `contrastActiveBorder`), the active tab, selected list items, buttons and badges.
- Zacess Yellow on Black draws the integrated terminal's default text in white with a yellow cursor, so yellow warnings and other light ANSI output stand apart from normal text. ANSI white is a light grey so it stays distinct too.
- Zacess Cream keeps cream for the editor and the terminal and uses a quieter warm neutral for the side bar, activity bar, title bar, status bar and tabs.
- Each theme uses one accent for focus and active states.

### Fixed

- Zacess Cream builds on the normal light base instead of the high contrast light one. Every theme now sets the inline code, code block, quote, hover, notification, quick input, menu, list, input, dropdown, badge, button and keybinding colours itself. Inline code in Markdown previews and extension pages is readable in Cream again.

## [0.1.0] - 2026-10-14

### Added

- Zacess Light, Zacess Dark, Zacess Yellow on Black and Zacess Cream, matching the four contrast themes in the Zacess reader.
- Editor, workbench, terminal and semantic token colours, with every text and syntax colour at 7:1 contrast or more.
- Bold keywords, italic comments and parameters and underlined invalid code, so colour is never the only signal.

[1.6.0]: https://github.com/zacesshq/themes/releases/tag/v1.6.0
[1.5.0]: https://github.com/zacesshq/themes/releases/tag/v1.5.0
[1.4.0]: https://github.com/zacesshq/themes/releases/tag/v1.4.0
[1.3.0]: https://github.com/zacesshq/themes/releases/tag/v1.3.0
[0.12.1]: https://github.com/zacesshq/themes/releases/tag/v0.12.1
[0.12.0]: https://github.com/zacesshq/themes/releases/tag/v0.12.0
[0.11.0]: https://github.com/zacesshq/themes/releases/tag/v0.11.0
[0.10.0]: https://github.com/zacesshq/themes/releases/tag/v0.10.0
[0.9.0]: https://github.com/zacesshq/themes/releases/tag/v0.9.0
[0.8.0]: https://github.com/zacesshq/themes/releases/tag/v0.8.0
[0.7.0]: https://github.com/zacesshq/themes/releases/tag/v0.7.0
[0.6.1]: https://github.com/zacesshq/themes/releases/tag/v0.6.1
[0.6.0]: https://github.com/zacesshq/themes/releases/tag/v0.6.0
[0.5.0]: https://github.com/zacesshq/themes/releases/tag/v0.5.0
[0.4.0]: https://github.com/zacesshq/themes/releases/tag/v0.4.0
[0.3.0]: https://github.com/zacesshq/themes/releases/tag/v0.3.0
[0.2.1]: https://github.com/zacesshq/themes/releases/tag/v0.2.1
[0.2.0]: https://github.com/zacesshq/themes/releases/tag/v0.2.0
[0.1.5]: https://github.com/zacesshq/themes/releases/tag/v0.1.5
[0.1.4]: https://github.com/zacesshq/themes/releases/tag/v0.1.4
[0.1.3]: https://github.com/zacesshq/themes/releases/tag/v0.1.3
[0.1.2]: https://github.com/zacesshq/themes/releases/tag/v0.1.2
[0.1.1]: https://github.com/zacesshq/themes/releases/tag/v0.1.1
[0.1.0]: https://github.com/zacesshq/themes/releases/tag/v0.1.0
