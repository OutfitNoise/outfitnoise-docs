/** Colours of code. Every word stands for a token of the active theme: "string" is var(--code-string) in src/styles/globals.css. */
export const codeTheme = {
  name: "outfitnoise",
  appearance: "dark",
  cssVariables: { prefix: "--code-" },
  style: {
    "editor.foreground": "foreground",
    syntax: {
      comment: { color: "comment", font_style: "italic" },
      "comment.doc": { color: "comment", font_style: "italic" },
      string: { color: "string" },
      number: { color: "value" },
      boolean: { color: "value" },
      constant: { color: "value" },
      "constant.builtin": { color: "value" },
      "variable.special": { color: "value" },
      keyword: { color: "accent" },
      operator: { color: "accent" },
      tag: { color: "accent" },
      function: { color: "name" },
      property: { color: "name" },
      "property.json_key": { color: "name" },
      attribute: { color: "name" },
      variable: { color: "foreground" },
    },
  },
} as const;
