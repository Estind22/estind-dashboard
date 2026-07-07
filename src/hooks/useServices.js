import api from "@/lib/services/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useServices = () => {
    const queryClient = useQueryClient();

    const servicesQuery = (params = {}) => {
        const filteredParams = Object.fromEntries(
            Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
        );
        return useQuery({
            queryKey: ['services', filteredParams],
            queryFn: () => api.get('/services', { params: filteredParams }),
            keepPreviousData: true,
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch services');
            }
        });
    };

    const createService = useMutation({
        mutationFn: (data) => api.post('/services', data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['services'] });
            toast.success('Service created successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to create service');
        }
    });

    const updateService = useMutation({
        mutationFn: ({ id, data }) => api.put(`/services/${id}`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['services'] });
            toast.success('Service updated successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to update service');
        }
    });

    const deleteService = useMutation({
        mutationFn: ({ id }) => api.delete(`/services/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['services'] });
            toast.success('Service deleted successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to delete service');
        }
    });

    return { servicesQuery, createService, updateService, deleteService };
};
