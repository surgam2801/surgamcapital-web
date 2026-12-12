/** Plan and option parsed from an AMFI scheme name ("... - Direct Plan - Growth"). */
export function fundMeta(name: string): { plan: "direct" | "regular"; option: string } {
  const n = name.toLowerCase();
  const plan = n.includes("direct") ? "direct" : "regular";
  const option = n.includes("idcw") || n.includes("dividend") ? "IDCW" : n.includes("growth") ? "Growth" : "—";
  return { plan, option };
}
