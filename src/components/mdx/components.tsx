import type { MDXComponents } from "mdx/types";
import { RELEASE } from "@/config/release";
import {
  Accordion,
  BrowserPage,
  Card,
  Cards,
  DocLink,
  FileTree,
  H2,
  H3,
  H4,
  Kbd,
  NavPath,
  ReleaseInfo,
  Since,
  Steps,
  Table,
} from "./basics";
import { Callout } from "./callout";
import { InlineCode, Pre } from "./code";
import { Diagram, Mermaid } from "./diagram";
import { EnvList, EnvReference, EnvVar } from "./env";
import { Gallery, Shot } from "./shot";
import { Tab, Tabs } from "./tabs";

/** The number of the documented version, so that no article repeats it. */
const Version = () => <>{RELEASE.version}</>;

/** Everything that an article can use without an import. docs/authoring.md shows an example of each. */
export const mdxComponents: MDXComponents = {
  a: DocLink,
  h2: H2,
  h3: H3,
  h4: H4,
  pre: Pre,
  code: InlineCode,
  table: Table,
  Accordion,
  BrowserPage,
  Callout,
  Card,
  Cards,
  Diagram,
  EnvList,
  EnvReference,
  EnvVar,
  FileTree,
  Gallery,
  Kbd,
  Mermaid,
  NavPath,
  ReleaseInfo,
  Shot,
  Since,
  Steps,
  Tab,
  Tabs,
  Version,
};
