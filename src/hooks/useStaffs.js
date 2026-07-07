import api from "@/lib/services/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useStaffs = () => {
    const queryClient = useQueryClient();

    const staffsQuery = (params = {}) => {
        const safeParams = params || {};
        const filteredParams = Object.fromEntries(
            Object.entries(safeParams).filter(([_, value]) => value !== undefined && value !== null && value !== '')
        );

        return useQuery({
            queryKey: ['staffs', filteredParams],
            queryFn: () => api.get(`/users/list`, { params: filteredParams }),
            keepPreviousData: true,
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || err.message || 'Failed to fetch staff members');
            }
        });
    };

    const createStaff = useMutation({
        mutationFn: ({ data }) => api.post('/users/create', data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['staffs'] });
            toast.success('Staff member created successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to create staff member');
        }
    });

    const updateStaff = useMutation({
        mutationFn: ({ userId, data }) => api.patch(`/users/update/${userId}`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['staffs'] });
            toast.success('Staff member updated successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to update staff member');
        }
    });

    const deleteStaff = useMutation({
        mutationFn: ({ userId }) => api.delete(`/users/delete/${userId}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['staffs'] });
            toast.success('Staff member deleted successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to delete staff member');
        }
    });

    return {
        staffsQuery,
        createStaff,
        updateStaff,
        deleteStaff
    };
};