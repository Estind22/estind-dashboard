import api from "@/lib/services/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useCompanyDetails = () => {
    const queryClient = useQueryClient();

    const companyDetailsQuery = () => {
        return useQuery({
            queryKey: ['company-details'],
            queryFn: () => api.get('/company-details').then(res => res.data?.data || res.data),
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch company details');
            }
        });
    };

    const updateCompanyDetails = useMutation({
        mutationFn: (data) => api.post('/company-details', data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['company-details'] });
            toast.success('Company details updated successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to update company details');
        }
    });

    return { companyDetailsQuery, updateCompanyDetails };
};
