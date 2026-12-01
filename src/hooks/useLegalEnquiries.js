import api from "@/lib/services/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useLegalEnquiries = () => {
    const queryClient = useQueryClient();

    const legalEnquiriesQuery = (params = {}) => {
        const filteredParams = Object.fromEntries(
            Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== "")
        );
        return useQuery({
            queryKey: ["legal-enquiries", filteredParams],
            queryFn: () => api.get("/legal-enquiries", { params: filteredParams }),
            keepPreviousData: true,
            staleTime: 1000 * 60 * 2,
            onError: (err) => {
                toast.error(err?.response?.data?.message || "Failed to fetch legal enquiries");
            },
        });
    };

    const updateLegalEnquiry = useMutation({
        mutationFn: ({ id, ...payload }) => api.patch(`/legal-enquiries/${id}`, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["legal-enquiries"] });
            toast.success("Legal enquiry updated successfully");
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || "Failed to update legal enquiry");
        },
    });

    const deleteLegalEnquiry = useMutation({
        mutationFn: (id) => api.delete(`/legal-enquiries/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["legal-enquiries"] });
            toast.success("Legal enquiry deleted successfully");
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || "Failed to delete legal enquiry");
        },
    });

    return { legalEnquiriesQuery, updateLegalEnquiry, deleteLegalEnquiry };
};
