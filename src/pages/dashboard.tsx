import { useTranslation } from "react-i18next";
import { Placeholder } from "@/components/Placeholder";
import { RequireAuth, useAuth } from "@/lib/auth";

function Dashboard() {
  const { t } = useTranslation();
  const { investor, logout } = useAuth();
  return (
    <Placeholder title="Dashboard">
      <p>Signed in as +91 {investor?.phone.slice(-10)}</p>
      <button type="button" onClick={() => void logout()}>
        {t("nav.logout")}
      </button>
    </Placeholder>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <Dashboard />
    </RequireAuth>
  );
}
