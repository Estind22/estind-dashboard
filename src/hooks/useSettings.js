import api from "@/lib/services/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useSettings = () => {
    const queryClient = useQueryClient();

    const getSettingQuery = (key) => {
        return useQuery({
            queryKey: ['setting', key],
            queryFn: () => api.get(`/settings/${key}`),
            onError: (err) => {
                toast.error(err?.response?.data?.message || 'Failed to fetch settings');
            }
        });
    };

    const updateSetting = useMutation({
        mutationFn: (data) => api.post('/settings', data),
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['setting'] });
            toast.success('Settings updated successfully');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to update settings');
        }
    });

    return { getSettingQuery, updateSetting };
};
