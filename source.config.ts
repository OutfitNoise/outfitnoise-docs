import { remarkMdxMermaid } from "fumadocs-core/mdx-plugins";
import { defineConfig } from "fumadocs-mdx/config";
import { codeTheme } from "./src/lib/code-theme.ts";

export default defineConfig({
  mdxOptions: {
    remarkPlugins: [remarkMdxMermaid],
    // Only one theme: its colours are variables, so code follows every theme and both modes.
    rehypeCodeOptions: { themes: { light: codeTheme }, defaultColor: "light", icon: false },
  },
});
