export type TenantDto = {
    id: number;
    name: string;
    description: string;
    status: string;
    createdAt: string;
    updatedAt: string;
    sites?: any[]; // TODO: Define a proper type for sites
    templates?: any[]; // TODO: Define a proper type for templates
    media?: any[]; // TODO: Define a proper type for media
    users?: any[]; // TODO: Define a proper type for users
}