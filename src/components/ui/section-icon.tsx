import {
  BookOpen,
  Code,
  Layers,
  LifeBuoy,
  type LucideIcon,
  Palette,
  Rocket,
  Server,
  ShieldCheck,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  User,
  UserCog,
  Users,
  Wrench,
} from "lucide-react";
import { SECTIONS, type SectionId } from "@/config/sections";

const ICONS: Record<(typeof SECTIONS)[SectionId], LucideIcon> = {
  BookOpen,
  Code,
  Layers,
  LifeBuoy,
  Palette,
  Rocket,
  Server,
  ShieldCheck,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  User,
  UserCog,
  Users,
  Wrench,
};
export function SectionIcon({ id, className }: { id: SectionId; className?: string }) {
  const Icon = ICONS[SECTIONS[id]];
  return <Icon aria-hidden className={className} />;
}
