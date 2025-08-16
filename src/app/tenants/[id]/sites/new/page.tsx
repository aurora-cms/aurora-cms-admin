import BasePage from "@/components/page/base-page";
import NewTenantSiteClientPage from "@/app/tenants/[id]/sites/new/client-page";

export default async function NewSitePage({params}: { params: Promise<{ id: number }> }) {
    const {id} = await params;

    return (
        <BasePage>
            <NewTenantSiteClientPage tenantId={id} />
        </BasePage>
    );
}