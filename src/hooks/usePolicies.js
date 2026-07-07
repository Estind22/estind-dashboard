import api from "@/lib/services/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const usePolicies = () => {
    const queryClient = useQueryClient();

    const policiesQuery = () => {
        return useQuery({
            queryKey: ['policies'],
            queryFn: () => api.get(`/policy`),
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || err.message || 'Failed to fetch policies');
            }
        });
    };

    const createPolicy = useMutation({
        mutationFn: ({ data }) => api.post('/policy', data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['policies'] });
            toast.success('Policy created successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to create policy');
        }
    });

    const updatePolicy = useMutation({
        mutationFn: ({ policyId, data }) => api.put(`/policy/${policyId}`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['policies'] });
            toast.success('Policy updated successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to update policy');
        }
    });

    return {
        policiesQuery,
        createPolicy,
        updatePolicy
    };
};
