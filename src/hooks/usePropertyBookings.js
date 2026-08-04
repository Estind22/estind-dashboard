import api from "@/lib/services/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const usePropertyBookings = () => {
    const queryClient = useQueryClient();

    // Query paginated property bookings
    const propertyBookingsQuery = (params = {}) => {
        const filteredParams = Object.fromEntries(
            Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
        );
        return useQuery({
            queryKey: ['admin-property-bookings', filteredParams],
            queryFn: () => api.get('/orders/properties/admin/all', { params: filteredParams }),
            keepPreviousData: true,
            staleTime: 1000 * 60 * 2,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch property bookings');
            }
        });
    };

    // Update paymentStatus or property bookingStatus
    const updatePropertyBookingStatus = useMutation({
        mutationFn: ({ id, data }) => api.put(`/orders/properties/admin/update/${id}`, data),
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['admin-property-bookings'] });
            toast.success(res?.data?.message || 'Booking status updated successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to update booking status');
        }
    });

    return { propertyBookingsQuery, updatePropertyBookingStatus };
};
