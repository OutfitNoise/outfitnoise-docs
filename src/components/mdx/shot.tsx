import { ZoomIn } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { getPage } from "@/i18n/server";
import { cn } from "@/lib/cn";
import { Zoom } from "./zoom";

/** Sizes of the pictures, see docs/screenshots.md. */
const SIZE = { desktop: { width: 1440, height: 1000 }, mobile: { width: 780, height: 1688 } };
type Device = keyof typeof SIZE;

/** A screen of the app in the language of the page: public/screenshots/<language>/<id>-<device>.webp. */
export async function Shot({
  id,
  alt,
  caption,
  device = "desktop",
}: {
  id: string;
  alt: string;
  caption?: string;
  device?: Device | "both";
}) {
  const { locale, messages: m } = await getPage();
  const devices: Device[] = device === "both" ? ["desktop", "mobile"] : [device];
  return (
    <figure className="not-prose">
      <div className={cn(device === "both" && "grid items-start gap-3 sm:grid-cols-[3fr_1fr]")}>
        {devices.map((d) => {
          const label = devices.length > 1 ? `${alt} (${m.components[d]})` : alt;
          const picture = { src: `/screenshots/${locale}/${id}-${d}.webp`, ...SIZE[d], quality: 85 };
          return (
            <Zoom
              key={d}
              title={label}
              open={`${m.components.enlarge}: ${label}`}
              close={m.common.close}
              className={cn("rounded-image border border-line", d === "mobile" && "mx-auto max-w-72")}
              large={
                <Image
                  {...picture}
                  alt={label}
                  sizes="100vw"
                  loading="eager"
                  className="max-h-[calc(100dvh-5rem)] w-auto max-w-full object-contain"
                />
              }
            >
              <Image
                {...picture}
                alt={label}
                sizes={d === "mobile" ? "288px" : "(min-width: 48rem) 768px, 100vw"}
                className="h-auto w-full"
              />
              <span
                aria-hidden
                className="absolute right-2 bottom-2 grid size-9 place-items-center rounded-button border border-line bg-background text-ink"
              >
                <ZoomIn className="size-4.5" />
              </span>
            </Zoom>
          );
        })}
      </div>
      {caption && <figcaption className="mt-2 text-small text-secondary">{caption}</figcaption>}
    </figure>
  );
}
export const Gallery = ({ children }: { children: ReactNode }) => (
  <div className="not-prose grid grid-cols-1 items-start gap-4 sm:grid-cols-2">{children}</div>
);
