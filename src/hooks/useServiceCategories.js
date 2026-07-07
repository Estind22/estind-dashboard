import api from "@/lib/services/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useServiceCategories = () => {
    const queryClient = useQueryClient();

    const serviceCategoriesQuery = (params = {}) => {
        const filteredParams = Object.fromEntries(
            Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
        );
        return useQuery({
            queryKey: ['service-categories', filteredParams],
            queryFn: () => api.get('/service-categories', { params: filteredParams }),
            keepPreviousData: true,
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch service categories');
            }
        });
    };

    const createServiceCategory = useMutation({
        mutationFn: (data) => api.post('/service-categories', data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['service-categories'] });
            toast.success('Service category created successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to create service category');
        }
    });

    const updateServiceCategory = useMutation({
        mutationFn: ({ id, data }) => api.put(`/service-categories/${id}`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['service-categories'] });
            toast.success('Service category updated successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to update service category');
        }
    });

    const deleteServiceCategory = useMutation({
        mutationFn: ({ id }) => api.delete(`/service-categories/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['service-categories'] });
            toast.success('Service category deleted successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to delete service category');
        }
    });

    return { serviceCategoriesQuery, createServiceCategory, updateServiceCategory, deleteServiceCategory };
};
