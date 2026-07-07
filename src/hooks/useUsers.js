// hooks/useUsers.js
import api from "@/lib/services/axios";
import { useQuery, useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useUsers = () => {

    // get company details
    const getUserDetails = () => {
        return useQuery({
            queryKey: ["user"],
            queryFn: async () => api.get(`/users/myProfile`).then(res => res.data),
            keepPreviousData: true,
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(err?.response?.data?.message || "Failed to get my profile details");
            },
        });
    };

    const getUserActiveSessions = (id) => {
        return useQuery({
            queryKey: ["user", id],
            queryFn: async () => api.get(`/users/${id}/activeSessions`).then(res => res.data),
            keepPreviousData: true,
            staleTime: 1000 * 60,
            onError: (err) => {
                toast.error(err?.response?.data?.message || "Failed to get user active sessions.");
            },
        })
    }

    const updatePassword = useMutation({
        mutationFn: async ({ currentPassword, newPassword, confirmPassword }) => {
            return api.patch(`/users/update-password`, { currentPassword, newPassword, confirmPassword }).then(res => res.data);
        },
        onSuccess: (data) => {
            toast.success(data?.message || "Password updated successfully");
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || "Failed to update password");
        }
    });

    return {
        getUserDetails,
        getUserActiveSessions,
        updatePassword
    }
}
