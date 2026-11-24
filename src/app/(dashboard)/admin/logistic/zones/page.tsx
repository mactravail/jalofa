import { AdminPage } from "@/components/admin/admin-page";
import { ZonesManager } from "@/components/admin/logistic/zones-manager";
import { listCities } from "@/lib/logistic/data";

export default async function LogisticZonesPage() {
  const cities = await listCities();
  return (
    <AdminPage
      title="Villes et zones"
      subtitle="Les lieux proposés dans l'application. Une zone désactivée disparaît des choix, sans toucher aux envois passés."
    >
      <ZonesManager cities={cities} />
    </AdminPage>
  );
}
