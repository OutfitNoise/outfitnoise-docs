import type { ReactNode } from "react";
import { NavTree } from "@/components/layout/nav-tree";
import { getPage } from "@/i18n/server";
import { navigation } from "@/lib/nav";

/** The sidebar stays while pages change, so it keeps its place and what is open. */
export default async function DocsLayout({ children }: { children: ReactNode }) {
  const { locale, messages: m } = await getPage();
  return (
    <div className="page grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
      <aside className="sticky top-(--header) hidden h-[calc(100dvh-var(--header))] overflow-y-auto overscroll-contain border-r border-line py-6 pr-4 lg:block">
        <NavTree sections={navigation(locale)} label={m.nav.main} />
      </aside>
      {children}
    </div>
  );
}
