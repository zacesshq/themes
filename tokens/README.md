# Zacess tokens

We build this local MIT package from [the palette](../palette/zacess.json). Its version follows
the palette. The package is private. From the themes root, run the following to build and check it.

```sh
npm run build
npm run check
npm run check:tokens
```

## CSS

Load [css/light.css](css/light.css) for a single theme. Each individual file puts custom
properties on `:root`. For switching, load [css/themes.css](css/themes.css) instead and set
`data-zacess-theme="warm-dark"` on the element containing the content.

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

## Data

- [themes.json](themes.json) contains the hex values. [index.js](index.js) exposes them as a
  default export and a named `themes` export, with [types](index.d.ts).
- [zacess.tokens.json](zacess.tokens.json) uses [DTCG 2025.10](https://www.designtokens.org/tr/2025.10/color/).
  Each colour has sRGB components and a six-digit hex fallback. A path such as
  `zacess.warm-dark.syntax.keyword` names one role. CSS uses the same groups and converts
  camel case to hyphens. Terminal slots follow the ANSI names, from `black` to `brightWhite`.
- [pairs.json](pairs.json) groups the palette contrast checks by theme. Each entry names the
  foreground `token` and the surface `on` with their hex values `colour` and `background`.
  The token also carries `$extensions["com.zacess.contrast"]`, a list of `on`, `wcag2`, `floor`
  and `kind` values. Kinds are `text`, `non-text` and `signal`. We round ratios down to two
  decimal places. Only the named combination has been measured at that floor.

```js
import themes from "./tokens/index.js";
import pairs from "./tokens/pairs.json" with { type: "json" };

const ink = themes.dark.ui.foreground;
const proof = pairs.dark.find(({ token, on }) =>
  token === "zacess.dark.ui.foreground" && on === "zacess.dark.ui.background"
);
```

The Warm pair uses a 4.5:1 text floor. Other text usually needs 7:1. Selections, line
highlights and dim ANSI slots have their own floors. A terminal slot used as a background
is measured with the terminal foreground on it. The [contrast checks](../docs/contrast.md)
also test differences in tone and simulated colour vision. Those distances are separate
from WCAG ratios.
