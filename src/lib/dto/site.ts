export type CreateSiteDto = {
    tenantId: number;
    name: string;
    description?: string;
    domain: string;
    logoUrl?: string;
    faviconUrl?: string;
    themeColor?: string;
    customCss?: string;
    customJs?: string;
    isActive?: boolean;
}

export type SiteDto = CreateSiteDto & {
    id: number;
    createdAt: string;
    updatedAt: string;
    isActive: boolean;
}

export type UpdateSiteDto = {
    id: number;
    tenantId?: number;
    name?: string;
    description?: string;
    domain?: string;
    logoUrl?: string;
    faviconUrl?: string;
    themeColor?: string;
    customCss?: string;
    customJs?: string;
    isActive?: boolean;
}