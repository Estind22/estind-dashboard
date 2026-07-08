import api from "@/lib/services/axios";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useDashboard = () => {
    
    const citiesCountQuery = () => {
        return useQuery({
            queryKey: ['dashboard-count-cities'],
            queryFn: () => api.get('/dashboard/cities/count').then(res => res.data?.data?.count ?? 0),
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch cities count');
            }
        });
    };

    const localitiesCountQuery = () => {
        return useQuery({
            queryKey: ['dashboard-count-localities'],
            queryFn: () => api.get('/dashboard/localities/count').then(res => res.data?.data?.count ?? 0),
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch localities count');
            }
        });
    };

    const projectsCountQuery = () => {
        return useQuery({
            queryKey: ['dashboard-count-projects'],
            queryFn: () => api.get('/dashboard/projects/count').then(res => res.data?.data?.count ?? 0),
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch projects count');
            }
        });
    };

    const propertiesCountQuery = () => {
        return useQuery({
            queryKey: ['dashboard-count-properties'],
            queryFn: () => api.get('/dashboard/properties/count').then(res => res.data?.data?.count ?? 0),
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch properties count');
            }
        });
    };

    const keymansCountQuery = () => {
        return useQuery({
            queryKey: ['dashboard-count-keymans'],
            queryFn: () => api.get('/dashboard/keymans/count').then(res => res.data?.data?.count ?? 0),
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch keymans count');
            }
        });
    };

    return {
        citiesCountQuery,
        localitiesCountQuery,
        projectsCountQuery,
        propertiesCountQuery,
        keymansCountQuery
    };
};
