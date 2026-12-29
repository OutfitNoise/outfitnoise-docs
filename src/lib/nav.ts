import type { Folder, Node } from "fumadocs-core/page-tree";
import { isSection, type SectionId } from "@/config/sections";
import type { Locale } from "@/i18n/config";
import { source } from "./source";

export type NavPage = { type: "page"; title: string; url: string };
export type NavFolder = { type: "folder"; title: string; url: string; children: NavNode[] };
export type NavNode = NavPage | NavFolder;
export type NavSection = NavFolder & { id: SectionId };

const text = (name: unknown) => String(name ?? "");
const folderPath = (folder: Folder) => folder.$ref?.folder ?? "";

function simplify(node: Node, locale: Locale): NavNode[] {
  if (node.type === "page") return [{ type: "page", title: text(node.name), url: node.url }];
  if (node.type === "separator") return [];
  return [
    {
      type: "folder",
      title: text(node.name),
      url: `/${locale}/${folderPath(node)}`,
      children: [...(node.index ? [node.index] : []), ...node.children].flatMap((child) => simplify(child, locale)),
    },
  ];
}

/** The sidebar: plain data, so the browser gets no more than titles and addresses. */
export function navigation(locale: Locale): NavSection[] {
  return source.getPageTree(locale).children.flatMap((node) => {
    if (node.type !== "folder") return [];
    const id = folderPath(node);
    const [folder] = simplify(node, locale);
    return isSection(id) && folder?.type === "folder" ? [{ ...folder, id }] : [];
  });
}

export const pagesOf = (node: NavNode): NavPage[] => (node.type === "page" ? [node] : node.children.flatMap(pagesOf));

/** The folders above an address, from the outside to the inside. */
export function trail(nodes: NavNode[], url: string): NavFolder[] | null {
  for (const node of nodes) {
    if (node.url === url) return [];
    if (node.type !== "folder") continue;
    const inner = trail(node.children, url);
    if (inner) return [node, ...inner];
  }
  return null;
}

export const findFolder = (nodes: NavNode[], url: string): NavFolder | undefined => {
  for (const node of nodes) {
    if (node.type !== "folder") continue;
    if (node.url === url) return node;
    const inner = findFolder(node.children, url);
    if (inner) return inner;
  }
};
