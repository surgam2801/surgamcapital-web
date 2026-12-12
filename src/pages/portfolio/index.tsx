import { Placeholder } from "@/components/Placeholder";
import { RequireAuth } from "@/lib/auth";

export default function PortfolioPage() {
  return (
    <RequireAuth>
      <Placeholder title="Portfolio" />
    </RequireAuth>
  );
}
