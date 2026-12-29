import { SearchButton } from "@/components/search/search";
import { ButtonLink } from "@/components/ui/button";
import { getPage } from "@/i18n/server";

export default async function NotFound() {
  const { locale, messages: m } = await getPage();
  return (
    <main id="content" tabIndex={-1} className="page py-16 outline-none">
      <h1>{m.notFound.title}</h1>
      <p className="mt-4 max-w-xl text-lead text-secondary">{m.notFound.text}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink look="primary" href={`/${locale}`}>
          {m.notFound.home}
        </ButtonLink>
        <SearchButton texts={m.search} full />
      </div>
    </main>
  );
}
