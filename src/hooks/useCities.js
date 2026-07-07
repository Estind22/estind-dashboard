import api from "@/lib/services/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useCities = () => {
    const queryClient = useQueryClient();

    const citiesQuery = (params = {}) => {
        const filteredParams = Object.fromEntries(
            Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
        );
        return useQuery({
            queryKey: ['cities', filteredParams],
            queryFn: () => api.get('/cities', { params: filteredParams }),
            keepPreviousData: true,
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch cities');
            }
        });
    };

    const createCity = useMutation({
        mutationFn: (data) => api.post('/cities', data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cities'] });
            toast.success('City created successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to create city');
        }
    });

    const updateCity = useMutation({
        mutationFn: ({ id, data }) => api.put(`/cities/${id}`, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['cities'] });
            toast.success('City updated successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to update city');
        }
    });

    const deleteCity = useMutation({
        mutationFn: ({ id }) => api.delete(`/cities/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cities'] });
            toast.success('City deleted successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to delete city');
        }
    });

    return { citiesQuery, createCity, updateCity, deleteCity };
};
