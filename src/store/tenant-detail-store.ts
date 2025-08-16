'use client';

import { create } from 'zustand';
import { TenantDto } from '@/lib/dto/tenant';

interface TenantDetailState {
  tenant: TenantDto | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchTenant: (id: number) => Promise<void>;
  updateTenant: (updatedTenant: Partial<TenantDto>) => Promise<boolean>;
  deactivateTenant: () => Promise<boolean>;
  activateTenant: () => Promise<boolean>;
  deleteTenant: () => Promise<boolean>;
  reset: () => void;
}

export const useTenantDetailStore = create<TenantDetailState>((set, get) => ({
  tenant: null,
  isLoading: false,
  error: null,
  
  fetchTenant: async (id: number) => {
    try {
      set({ isLoading: true, error: null });
      console.log(`Fetching details for tenant ID: ${id}`);
      
      const response = await fetch(`http://localhost:8080/api/v1/tenants/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Error fetching tenant: ${errorData.message || response.statusText}`);
      }
      
      const data = await response.json();
      set({ tenant: data, isLoading: false });
    } catch (error) {
      console.error("Error fetching tenant:", error);
      set({ 
        error: error instanceof Error ? error.message : "Unknown error fetching tenant", 
        isLoading: false 
      });
    }
  },
  
  updateTenant: async (updatedTenant: Partial<TenantDto>) => {
    try {
      const { tenant } = get();
      if (!tenant) {
        set({ error: "No tenant loaded to update" });
        return false;
      }
      
      set({ isLoading: true, error: null });
      
      const response = await fetch(`http://localhost:8080/api/v1/tenants/${tenant.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...tenant, ...updatedTenant }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Error updating tenant: ${errorData.message || response.statusText}`);
      }
      
      const data = await response.json();
      set({ tenant: data.data, isLoading: false });
      return true;
    } catch (error) {
      console.error("Error updating tenant:", error);
      set({ 
        error: error instanceof Error ? error.message : "Unknown error updating tenant", 
        isLoading: false 
      });
      return false;
    }
  },
  
  deactivateTenant: async () => {
    const { tenant, updateTenant } = get();
    if (!tenant) {
      set({ error: "No tenant loaded to deactivate" });
      return false;
    }
    
    return await updateTenant({ status: "inactive" });
  },
  activateTenant: async () => {
    const { tenant, updateTenant } = get();
    if (!tenant) {
      set({ error: "No tenant loaded to deactivate" });
      return false;
    }

    return await updateTenant({ status: "active" });
  },
  
  deleteTenant: async () => {
    try {
      const { tenant } = get();
      if (!tenant) {
        set({ error: "No tenant loaded to delete" });
        return false;
      }
      
      set({ isLoading: true, error: null });
      
      const response = await fetch(`http://localhost:8080/api/v1/tenants/${tenant.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Error deleting tenant: ${errorData.message || response.statusText}`);
      }
      
      set({ tenant: null, isLoading: false });
      return true;
    } catch (error) {
      console.error("Error deleting tenant:", error);
      set({ 
        error: error instanceof Error ? error.message : "Unknown error deleting tenant", 
        isLoading: false 
      });
      return false;
    }
  },
  
  reset: () => {
    set({ tenant: null, isLoading: false, error: null });
  }
}));