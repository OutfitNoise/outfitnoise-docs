import Link from "next/link";
import { EnvBrowser } from "@/components/env/env-browser";
import { NeedBadge } from "@/components/env/need-badge";
import { ENV_VARS, envVar } from "@/data/env";
import { getPage } from "@/i18n/server";
import { Table } from "./basics";

const PAGE = "/configuration/environment-variables";

/** The name of a variable in a sentence, as a link to its place in the reference. An unknown name stops the build. */
export async function EnvVar({ name }: { name: string }) {
  const { locale } = await getPage();
  return (
    <Link href={`/${locale}${PAGE}#${envVar(name).name}`} translate="no" className="code link">
      {name}
    </Link>
  );
}

/** A small table of some variables: name, whether it is needed, purpose. */
export async function EnvList({ names }: { names: string[] }) {
  const { locale, messages: m } = await getPage();
  return (
    <Table>
      <tbody>
        {names.map(envVar).map((v) => (
          <tr key={v.name} className="first:[&_td]:border-t-0">
            <td>
              <EnvVar name={v.name} />
            </td>
            <td>
              <NeedBadge need={v.need} label={m.env.needs[v.need]} />
            </td>
            <td>{v.purpose[locale]}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

export async function EnvReference() {
  const { locale, messages: m } = await getPage();
  // The browser gets only the language of the page.
  const vars = ENV_VARS.map((v) => ({
    ...v,
    purpose: v.purpose[locale],
    format: v.format[locale],
    wrong: v.wrong[locale],
    compose: v.compose?.[locale],
    coolify: v.coolify?.[locale],
  }));
  return <EnvBrowser vars={vars} texts={m.env} copied={m.common.copied} />;
}
