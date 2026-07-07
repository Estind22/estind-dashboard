import api from "@/lib/services/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useLocalities = () => {
    const queryClient = useQueryClient();

    const localitiesQuery = (params = {}) => {
        const filteredParams = Object.fromEntries(
            Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
        );
        return useQuery({
            queryKey: ['localities', filteredParams],
            queryFn: () => api.get('/localities', { params: filteredParams }),
            keepPreviousData: true,
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch localities');
            }
        });
    };

    const createLocality = useMutation({
        mutationFn: (data) => api.post('/localities', data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['localities'] });
            toast.success('Locality created successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to create locality');
        }
    });

    const updateLocality = useMutation({
        mutationFn: ({ id, data }) => api.put(`/localities/${id}`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['localities'] });
            toast.success('Locality updated successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to update locality');
        }
    });

    const deleteLocality = useMutation({
        mutationFn: ({ id }) => api.delete(`/localities/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['localities'] });
            toast.success('Locality deleted successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to delete locality');
        }
    });

    return { localitiesQuery, createLocality, updateLocality, deleteLocality };
};
