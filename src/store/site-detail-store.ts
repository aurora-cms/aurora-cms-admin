import {CreateSiteDto, SiteDto, UpdateSiteDto} from "@/lib/dto/site";
import {create} from "zustand";

interface SiteDetailState {
    site: SiteDto | null;
    isLoading: boolean;
    error: string | null;

    // Actions
    fetchSite: (id: number) => Promise<void>;
    createSite: (newSite: CreateSiteDto) => Promise<boolean>;
    updateSite: (updatedSite: Partial<UpdateSiteDto>) => Promise<boolean>;
    deleteSite: () => Promise<boolean>;
    reset: () => void;
}

export const useSiteDetailStore = create<SiteDetailState>((set, get) => ({
    site: null,
    isLoading: false,
    error: null,

    fetchSite: async (id: number) => {
        try {
            set({ isLoading: true, error: null });
            console.log(`Fetching details for site ID: ${id}`);

            const response = await fetch(`http://localhost:8080/api/v1/sites/${id}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Error fetching site: ${errorData.message || response.statusText}`);
            }

            const data = await response.json();
            set({ site: data.data, isLoading: false });
        } catch (error) {
            console.error("Error fetching site:", error);
            set({
                error: error instanceof Error ? error.message : "Unknown error fetching site",
                isLoading: false
            });
        }
    },

    createSite: async (newSite: CreateSiteDto) => {
        try {
            set({ isLoading: true, error: null });

            const response = await fetch('http://localhost:8080/api/v1/sites', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newSite),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Error creating site: ${errorData.message || response.statusText}`);
            }

            const data = await response.json();
            set({ site: data.data, isLoading: false });
            return true;
        } catch (error) {
            console.error("Error creating site:", error);
            set({
                error: error instanceof Error ? error.message : "Unknown error creating site",
                isLoading: false
            });
            return false;
        }
    },

    updateSite: async (updatedSite: Partial<UpdateSiteDto>) => {
        try {
            const {site} = get();
            if (!site) {
                set({error: "No site loaded to update"});
                return false;
            }

            set({isLoading: true, error: null});

            const response = await fetch(`http://localhost:8080/api/v1/sites/${site.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({...site, ...updatedSite}),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Error updating site: ${errorData.message || response.statusText}`);
            }
            const data = await response.json();
            set({site: data.data, isLoading: false});
            return true;
        } catch (error) {
            console.error("Error updating site:", error);
            set({
                error: error instanceof Error ? error.message : "Unknown error updating site",
                isLoading: false
            });
            return false;
        }
    },

    deleteSite: async () => {
        try {
            const {site} = get();
            if (!site) {
                set({error: "No site loaded to delete"});
                return false;
            }

            set({isLoading: true, error: null});

            const response = await fetch(`http://localhost:8080/api/v1/sites/${site.id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Error deleting site: ${errorData.message || response.statusText}`);
            }

            set({site: null, isLoading: false});
            return true;
        } catch (error) {
            console.error("Error deleting site:", error);
            set({
                error: error instanceof Error ? error.message : "Unknown error deleting site",
                isLoading: false
            });
            return false;
        }
    },



    reset: () => {
        set({
            site: null,
            isLoading: false,
            error: null
        });
    },
}));