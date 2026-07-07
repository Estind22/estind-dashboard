//src/hooks/useAssets.js
import api from "@/lib/services/axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useAssets = () => {
    const queryClient = useQueryClient();

    // LIST ASSETS
    const assetsQuery = (params = {}) => {
        const filteredParams = Object.fromEntries(
            Object.entries(params).filter(
                ([_, value]) =>
                    value !== undefined &&
                    value !== null &&
                    value !== ""
            )
        );

        return useQuery({
            queryKey: ["assets", filteredParams],
            queryFn: () =>
                api.get("/asset/list", { params: filteredParams }),
            keepPreviousData: true,
            staleTime: 1000 * 60 * 5,
            onError: (err) => {
                toast.error(
                    err?.response?.data?.message ||
                    "Failed to fetch assets"
                );
            }
        });
    };

    // CREATE ASSET (save metadata after R2 upload)
    const createAsset = useMutation({
        mutationFn: (data) => api.post("/asset/create", data, {
            headers: {
                "Content-Type": undefined
            }
        }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["assets"] });
        },
        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                "Failed to save asset"
            );
        }
    });

    // UPDATE ASSET
    const updateAsset = useMutation({
        mutationFn: ({ id, data }) =>
            api.patch(`/asset/update/${id}`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["assets"] });
        },
        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                "Failed to update asset"
            );
        }
    });

    // DELETE ASSET
    const deleteAsset = useMutation({
        mutationFn: (id) =>
            api.delete(`/asset/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["assets"] });
        },
        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                "Failed to delete asset"
            );
        }
    });

    return {
        assetsQuery,
        createAsset,
        updateAsset,
        deleteAsset
    };
};
