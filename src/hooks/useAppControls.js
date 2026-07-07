import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/services/axios";
import toast from "react-hot-toast";

export const useAppControls = () => {
    const queryClient = useQueryClient();

    // Fetch App Controls
    const appControlsQuery = useQuery({
        queryKey: ["appControls"],
        queryFn: async () => {
            const response = await api.get("/app-controls");
            return response.data;
        },
    });

    // Update App Controls
    const updateAppControlsMutation = useMutation({
        mutationFn: async (data) => {
            const response = await api.put("/app-controls", data);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["appControls"] });
            toast.success("App controls updated successfully");
        },
        onError: (error) => {
            toast.error(error?.response?.data?.message || "Failed to update app controls");
        },
    });

    return {
        appControlsQuery,
        updateAppControlsMutation,
    };
};
