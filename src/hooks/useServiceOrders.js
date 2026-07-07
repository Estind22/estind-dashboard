import api from "@/lib/services/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useServiceOrders = () => {
    const queryClient = useQueryClient();

    // Query paginated service orders
    const serviceOrdersQuery = (params = {}) => {
        const filteredParams = Object.fromEntries(
            Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
        );
        return useQuery({
            queryKey: ['admin-service-orders', filteredParams],
            queryFn: () => api.get('/orders/services/admin/all', { params: filteredParams }),
            keepPreviousData: true,
            staleTime: 1000 * 60 * 2,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch service orders');
            }
        });
    };

    // Update individual item orderStatus or overall paymentStatus
    const updateOrderStatus = useMutation({
        mutationFn: ({ id, data }) => api.put(`/orders/services/admin/update/${id}`, data),
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['admin-service-orders'] });
            toast.success(res?.data?.message || 'Order status updated successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to update order status');
        }
    });

    return { serviceOrdersQuery, updateOrderStatus };
};
