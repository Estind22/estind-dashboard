import api from "@/lib/services/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useProperties = () => {
    const queryClient = useQueryClient();

    const propertiesQuery = (params = {}) => {
        const filteredParams = Object.fromEntries(
            Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
        );
        return useQuery({
            queryKey: ['properties', filteredParams],
            queryFn: () => api.get('/properties', { params: filteredParams }),
            keepPreviousData: true,
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch properties');
            }
        });
    };

    const createProperty = useMutation({
        mutationFn: (data) => api.post('/properties', data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['properties'] });
            toast.success('Property created successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to create property');
        }
    });

    const updateProperty = useMutation({
        mutationFn: ({ id, data }) => api.put(`/properties/${id}`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['properties'] });
            toast.success('Property updated successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to update property');
        }
    });

    const deleteProperty = useMutation({
        mutationFn: ({ id }) => api.delete(`/properties/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['properties'] });
            toast.success('Property deleted successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to delete property');
        }
    });

    return { propertiesQuery, createProperty, updateProperty, deleteProperty };
};
