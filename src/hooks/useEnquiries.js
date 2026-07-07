import api from "@/lib/services/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useEnquiries = () => {
    const queryClient = useQueryClient();

    const enquiriesQuery = (params = {}) => {
        const filteredParams = Object.fromEntries(
            Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
        );
        return useQuery({
            queryKey: ['enquiries', filteredParams],
            queryFn: () => api.get('/enquiries', { params: filteredParams }),
            keepPreviousData: true,
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch enquiries');
            }
        });
    };

    const updateEnquiryStatus = useMutation({
        mutationFn: ({ id, status }) => api.patch(`/enquiries/${id}`, { status }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['enquiries'] });
            toast.success('Enquiry status updated successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to update enquiry status');
        }
    });

    return { enquiriesQuery, updateEnquiryStatus };
};
