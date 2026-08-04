import api from "@/lib/services/axios";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useTransactions = () => {
    // Query unified transactions list
    const transactionsQuery = (params = {}) => {
        const filteredParams = Object.fromEntries(
            Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
        );
        return useQuery({
            queryKey: ['admin-transactions', filteredParams],
            queryFn: () => api.get('/transactions', { params: filteredParams }),
            keepPreviousData: true,
            staleTime: 1000 * 60 * 2,
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch transactions');
            }
        });
    };

    return { transactionsQuery };
};
