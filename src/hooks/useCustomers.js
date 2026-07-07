import api from "@/lib/services/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useCustomers = () => {
    const queryClient = useQueryClient();

    const customersQuery = (params = {}) => {
        const filteredParams = Object.fromEntries(
            Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
        );
        return useQuery({
            queryKey: ['customers', filteredParams],
            queryFn: async () => {
                const res = await api.get('/customers', { params: filteredParams });
                return res?.data?.data || res || { customers: [], totalCount: 0 };
            },
            keepPreviousData: true,
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch customers list');
            }
        });
    };

    const updateCustomer = useMutation({
        mutationFn: ({ id, data }) => api.put(`/customers/${id}`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['customers'] });
            toast.success('Customer profile updated successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to update customer');
        }
    });

    const deleteCustomer = useMutation({
        mutationFn: ({ id }) => api.delete(`/customers/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['customers'] });
            toast.success('Customer profile deleted successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to delete customer');
        }
    });

    return { customersQuery, updateCustomer, deleteCustomer };
};
