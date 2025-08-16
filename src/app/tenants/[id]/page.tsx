import BasePage from "@/components/page/base-page";
import TenantDetailClient from "./client-page";

export default async function TenantDetailPage({params}: { params: Promise<{ id: number }> }) {
    const {id} = await params;
    console.log(`Tenant ID from params: ${id}`);

    return (
        <BasePage>
            <TenantDetailClient id={id} />
        </BasePage>
    );
}
