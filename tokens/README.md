# zacess-tokens

The ten [Zacess colour themes](https://zacess.com/themes/) as CSS custom properties, Design Tokens
JSON and typed JavaScript. Every measured pair of colours comes with its contrast ratio and the
floor we hold it to.

```sh
npm install zacess-tokens
```

The package has no dependencies and runs no install scripts. Its version follows
[the palette](https://github.com/zacesshq/themes/blob/main/palette/zacess.json) it is built from.

The theme names are `dark`, `light`, `high-contrast-dark`, `high-contrast-light`,
`deep-contrast-dark`, `deep-contrast-light`, `warm-dark`, `warm-light`, `yellow-on-black` and
`cream`.

## CSS

With a bundler that reads CSS from packages, import one theme by its name. Each individual file
puts custom properties on `:root`.

```css
@import "zacess-tokens/css/light.css";
```

For switching, import every theme instead and set `data-zacess-theme="warm-dark"` on the element
containing the content.

```css
@import "zacess-tokens/css/themes.css";
```

A JavaScript entry point can import the same files, such as `import "zacess-tokens/css/themes.css"`.
Without a bundler, copy the file you need from `node_modules/zacess-tokens/css/` and link to it.

```css
article {
  color: var(--zacess-ui-foreground);
  background: var(--zacess-ui-background);
}

article a {
  color: var(--zacess-ui-link);
  text-decoration: underline;
}
```

The files set colours only. Keep an underline on a link and a visible focus outline on controls.
Keep keywords bold, comments and parameters italic and invalid code underlined. Do not rely
on hue to convey meaning.

## JavaScript and JSON

```js
import themes from "zacess-tokens";
import pairs from "zacess-tokens/pairs.json" with { type: "json" };

const ink = themes.dark.ui.foreground;
const proof = pairs.dark.find(({ token, on }) =>
  token === "zacess.dark.ui.foreground" && on === "zacess.dark.ui.background"
);
```

The package is an ES module that loads its JSON with import attributes, so it needs either a
bundler that supports them or Node.js 20.10 and later.

- `zacess-tokens` has the hex values as a default export and a named `themes` export, with the
  types `Theme` and `ThemeName`. `zacess-tokens/themes.json` holds the same values.
- `zacess-tokens/zacess.tokens.json` uses [DTCG 2025.10](https://www.designtokens.org/tr/2025.10/color/).
  Each colour has sRGB components and a six-digit hex fallback. A path such as
  `zacess.warm-dark.syntax.keyword` names one role. CSS uses the same groups and converts
  camel case to hyphens. Terminal slots follow the ANSI names, from `black` to `brightWhite`.
- `zacess-tokens/pairs.json` groups the palette contrast checks by theme. Each entry names the
  foreground `token` and the surface `on` with their hex values `colour` and `background`.
  The token also carries `$extensions["com.zacess.contrast"]`, a list of `on`, `wcag2`, `floor`
  and `kind` values. Kinds are `text`, `non-text` and `signal`. We round ratios down to two
  decimal places. Only the named combination has been measured at that floor.

## Contrast

The Warm pair uses a 4.5:1 text floor. Other text usually needs 7:1. Selections, line
highlights and dim ANSI slots have their own floors. A terminal slot used as a background
is measured with the terminal foreground on it. The
[contrast checks](https://github.com/zacesshq/themes/blob/main/docs/contrast.md)
also test differences in tone and simulated colour vision. Those distances are separate
from WCAG ratios.

A contrast or readability problem is a bug. Report it with the
[readability form](https://github.com/zacesshq/themes/issues/new?template=readability.yml).

## Building it

We generate everything here except this README from the palette in
[zacesshq/themes](https://github.com/zacesshq/themes). From the root of that repository, with
Node.js 24, run the following to build and check it.

```sh
npm ci --ignore-scripts
npm run build
npm run check
npm run check:tokens
```

Change a colour in the palette, never in a generated file. The full workflow is in
[CONTRIBUTING.md](https://github.com/zacesshq/themes/blob/main/CONTRIBUTING.md).

## Licence

[MIT](https://github.com/zacesshq/themes/blob/main/LICENSE)
