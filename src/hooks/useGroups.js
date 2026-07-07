import api from "@/lib/services/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useGroups = () => {
    const queryClient = useQueryClient();

    const groupsQuery = (params = {}) => {
        const filteredParams = Object.fromEntries(
            Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
        );
        return useQuery({
            queryKey: ['groups', filteredParams],
            queryFn: async () => {
                const res = await api.get('/groups', { params: filteredParams });
                return res?.data?.data || res || { groups: [], totalCount: 0 };
            },
            keepPreviousData: true,
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch groups list');
            }
        });
    };

    const createGroup = useMutation({
        mutationFn: (data) => api.post('/groups', data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['groups'] });
            toast.success('Group configuration registered successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to create group');
        }
    });

    const updateGroup = useMutation({
        mutationFn: ({ id, data }) => api.put(`/groups/${id}`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['groups'] });
            toast.success('Group configuration updated successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to update group');
        }
    });

    const deleteGroup = useMutation({
        mutationFn: ({ id }) => api.delete(`/groups/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['groups'] });
            toast.success('Group deleted successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to delete group');
        }
    });

    const reorderGroups = useMutation({
        mutationFn: (data) => api.put('/groups/reorder/bulk', data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['groups'] });
            toast.success('Groups sequence updated successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to reorder groups');
        }
    });

    return { groupsQuery, createGroup, updateGroup, deleteGroup, reorderGroups };
};
