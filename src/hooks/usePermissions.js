"use client";
import { useAuthStore } from "@/stores/useAuthStore";
import api from "@/lib/services/axios";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { MODULES, PERMISSIONS } from "@/lib/constants";

export function usePermissions() {
    const { user } = useAuthStore();
    // console.log(user)

    const abcd = useQuery({
        queryKey: ["userPermissions"],
        queryFn: () => api.get(`/users/${user._id}/getPermissions`),
        enabled: !!user?._id,
        staleTime: 1000 * 60, // 1 minute cache
        onError: (err) => {
            toast.error(err?.response?.data?.message || err.message || "Failed to fetch permissions");
        },
    });

    const userPermissions = abcd.data?.data?.data?.user?.permissions;
    const companyPermissions = abcd.data?.data?.data?.user?.modules;
    const ivrAgent = abcd.data?.data?.data?.user?.ivrAgent || null;

    // helper function to check permission
    const isModuleEnabled = (permission) => {
        if (user.role === 'admin') return true;
        return companyPermissions?.includes(permission);
    };

    // helper function to check permission
    const checkPermission = (permission) => {
        if (user?.role === 'admin' || user?.role === 'company') return true; // admin has all permissions

        if (!permission || !userPermissions) return false;
        return userPermissions.includes(permission);
    };

    // helper function to check if IVR calling is granted
    const isIVRGranted = () => {
        if (!isModuleEnabled(MODULES.INTEGRATION_IVR)) return false;
        if (user?.role === 'admin' || user?.role === 'company') return true;
        // Check if user has permission and is mapped to an agent
        return checkPermission(PERMISSIONS.INTEGRATION_IVR_CALL) && !!ivrAgent;
    };

    return {
        permissions: userPermissions || [],
        isModuleEnabled,
        checkPermission,
        isIVRGranted,
        ivrAgent,
    };
}
