import { Calculator, Car, Flag, GraduationCap, House, Landmark, PartyPopper, PieChart, PlaneTakeoff, RefreshCw, Shapes, ShieldPlus, TrendingUp, Umbrella, Wallet, ChartLine, BookOpen, type LucideIcon } from "lucide-react";

/** Icon names used in the shared JSON catalogues (`lucide` fields) -> components. */
const MAP: Record<string, LucideIcon> = {
  Umbrella, GraduationCap, House, Car, PartyPopper, PlaneTakeoff, ShieldPlus, Flag, RefreshCw, TrendingUp, Wallet,
  Landmark, Shapes, LineChart: ChartLine, Calculator, PieChart,
};

export const iconFor = (name: string): LucideIcon => MAP[name] ?? BookOpen;

/** Renders a catalogue icon by name. */
export function Glyph({ name, size = 22, className }: { name: string; size?: number; className?: string }) {
  const Icon = MAP[name] ?? BookOpen;
  return <Icon size={size} className={className} aria-hidden="true" />;
}
