import { Placeholder } from "@/components/Placeholder";
import { RequireAuth } from "@/lib/auth";

export default function PortfolioSectionPage() {
  return (
    <RequireAuth>
      <Placeholder title="Portfolio" />
    </RequireAuth>
  );
}
