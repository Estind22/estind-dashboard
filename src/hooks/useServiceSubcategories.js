import api from "@/lib/services/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useServiceSubcategories = () => {
    const queryClient = useQueryClient();

    const serviceSubcategoriesQuery = (params = {}) => {
        const filteredParams = Object.fromEntries(
            Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
        );
        return useQuery({
            queryKey: ['service-subcategories', filteredParams],
            queryFn: () => api.get('/service-subcategories', { params: filteredParams }),
            keepPreviousData: true,
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch service subcategories');
            }
        });
    };

    const createServiceSubcategory = useMutation({
        mutationFn: (data) => api.post('/service-subcategories', data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['service-subcategories'] });
            toast.success('Subcategory created successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to create subcategory');
        }
    });

    const updateServiceSubcategory = useMutation({
        mutationFn: ({ id, data }) => api.put(`/service-subcategories/${id}`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['service-subcategories'] });
            toast.success('Subcategory updated successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to update subcategory');
        }
    });

    const deleteServiceSubcategory = useMutation({
        mutationFn: ({ id }) => api.delete(`/service-subcategories/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['service-subcategories'] });
            toast.success('Subcategory deleted successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to delete subcategory');
        }
    });

    return { serviceSubcategoriesQuery, createServiceSubcategory, updateServiceSubcategory, deleteServiceSubcategory };
};
