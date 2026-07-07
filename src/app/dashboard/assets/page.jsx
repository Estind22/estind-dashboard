"use client";
import React, { useState, useMemo } from "react";
import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import { Button, Box, TextField, FormControl, InputLabel, Select, MenuItem, Tooltip, InputAdornment } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import AddIcon from "@mui/icons-material/Add";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import FolderIcon from "@mui/icons-material/Folder";
import StorageIcon from "@mui/icons-material/Storage";

import { useAssets } from "@/hooks/useAssets";
import { useAuthStore } from "@/stores/useAuthStore";

import AssetUploadDialog from "./components/AssetUploadDialog";
import AssetsList from "./components/AssetsList";
import ConfirmDelete from "./components/ConfirmDelete";
import StatCard2 from "@/components/shared/StatCard2";
import { useSearchParams } from "next/navigation";
import AccessDenied from "@/components/shared/AccessDenied";
import { usePermissions } from "@/hooks/usePermissions";
import { MODULES, PERMISSIONS } from "@/lib/constants";

function page() {

    const searchParams = useSearchParams();
    const isPicker = searchParams.get("picker") === "true";
    const isMulti = searchParams.get("multi") === "true";

    const { assetsQuery, deleteAsset } = useAssets();
    const { user } = useAuthStore();

    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteItem, setDeleteItem] = useState(null);

    const [search, setSearch] = useState("");
    const [fileType, setFileType] = useState("");
    const [selectedAssets, setSelectedAssets] = useState([]);

    const assetsData = assetsQuery({});
    const apiData = assetsData?.data?.data?.data || { assets: [] };

    const assets = apiData.assets || [];

    const { isModuleEnabled, checkPermission } = usePermissions();

    const filteredAssets = useMemo(() => {
        return assets.filter(a => {
            const matchSearch =
                !search ||
                a.name.toLowerCase().includes(search.toLowerCase()) ||
                a.tags?.some(t => t.toLowerCase().includes(search.toLowerCase())) ||
                a.uploadedBy?.name?.toLowerCase().includes(search.toLowerCase());

            const matchType =
                !fileType ||
                a.fileType.includes(fileType);

            return matchSearch && matchType;
        });
    }, [assets, search, fileType]);

    const totalSizeBytes = assets.reduce((sum, a) => sum + (a.size || 0), 0);

    const formatTotalSize = (bytes) => {
        if (!bytes) return "0 MB";
        const mb = bytes / (1024 * 1024);
        return mb < 1024
            ? `${mb.toFixed(2)} MB`
            : `${(mb / 1024).toFixed(2)} GB`;
    };


    const handleDelete = async () => {
        if (!deleteItem) return;
        await deleteAsset.mutateAsync(deleteItem._id);
        setDeleteItem(null);
    };

    const handleResetFilters = () => {
        setSearch("");
        setFileType("");
    };

    if (!isModuleEnabled(MODULES.ASSETS) || !checkPermission(PERMISSIONS.ASSETS_VIEW)) {
        return (
            <InnerDashboardLayout>
                <AccessDenied
                    title="Assets access disabled"
                    description="Your organization is not allow to access the Assets module."
                />
            </InnerDashboardLayout>
        );
    }

    return (
        <InnerDashboardLayout>
            {/* Header */}
            <div className="mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="font-bold text-3xl mt-1 mb-1">Assets Library</h2>
                    <p className="text-gray-500 text-sm sm:text-base">
                        Central place for brochures proposals demos and sales documents.
                    </p>
                </div>

                <div className="flex gap-3 items-center">
                    {isPicker && selectedAssets.length > 0 && (
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={() => {
                                const payload = selectedAssets.map(a => ({
                                    name: a.name,
                                    url: `https://treviondocs.browndevs.com/${a.r2Key}`,
                                    fileType: a.fileType
                                }));
                                window.opener.postMessage(
                                    {
                                        type: "ASSETS_SELECTED",
                                        assets: payload
                                    },
                                    "*"
                                );
                                window.close();
                            }}
                            sx={{ textTransform: "none", borderRadius: "2px", fontWeight: "bold" }}
                        >
                            Select Selected ({selectedAssets.length})
                        </Button>
                    )}

                    <Tooltip title="Refresh" arrow>
                        <span>
                            <Button
                                variant="outlined"
                                onClick={() => assetsData.refetch && assetsData.refetch()}
                                disabled={!!assetsData.isRefetching}
                            >
                                <RefreshIcon />
                            </Button>
                        </span>
                    </Tooltip>

                    {checkPermission(PERMISSIONS.ASSETS_CREATE) && (
                        <Tooltip title="Upload Asset" arrow>
                            <span>
                                <Button
                                    variant="outlined"
                                    startIcon={<AddIcon />}
                                    onClick={() => setDialogOpen(true)}
                                    sx={{ textTransform: "none", borderRadius: "2px" }}
                                >
                                    Upload Asset
                                </Button>
                            </span>
                        </Tooltip>
                    )}
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 gap-2 sm:gap-3 mt-5 mb-4">
                <StatCard2
                    title="Total Assets"
                    value={assets.length}
                    // subtitle="All uploaded documents"
                    Icon={FolderIcon}
                    bg="from-violet-600 to-purple-700"
                    loading={assetsData.isLoading}
                />

                <StatCard2
                    title="Total Size"
                    value={formatTotalSize(totalSizeBytes)}
                    // subtitle="Storage used by assets"
                    Icon={StorageIcon}
                    bg="from-teal-500 to-emerald-600"
                    loading={assetsData.isLoading}
                />

            </div>

            {/* Filters */}
            <div className="bg-card p-6 border border-border rounded-xl w-full">
                <div className="mb-5">
                    <h2 className="font-semibold text-2xl">Assets</h2>
                    <p className="text-gray-500 text-sm">
                        Download and manage company sales assets.
                    </p>
                </div>

                <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">

                    {/* Search – takes remaining space */}
                    <div className="w-full sm:flex-1">
                        <TextField
                            variant="outlined"
                            placeholder="Search asset name tags uploader..."
                            size="small"
                            fullWidth
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon sx={{ color: "#9CA3AF" }} />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    borderRadius: "7px",
                                    minHeight: 40,
                                },
                            }}
                        />
                    </div>

                    {/* File type + Reset */}
                    <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
                        <Box sx={{ minWidth: 200 }}>
                            <FormControl
                                fullWidth
                                size="small"
                                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "7px" } }}
                            >
                                <InputLabel>File Type</InputLabel>
                                <Select
                                    label="File Type"
                                    value={fileType}
                                    onChange={(e) => setFileType(e.target.value)}
                                >
                                    <MenuItem value="">All</MenuItem>
                                    <MenuItem value="pdf">PDF</MenuItem>
                                    <MenuItem value="image">Image</MenuItem>
                                    <MenuItem value="word">Doc Docx</MenuItem>
                                    <MenuItem value="presentation">PPT PPTX</MenuItem>
                                    <MenuItem value="sheet">Excel CSV</MenuItem>
                                </Select>
                            </FormControl>
                        </Box>

                        <Tooltip title="Reset filters" arrow>
                            <span>
                                <Button variant="outlined" onClick={handleResetFilters}>
                                    <RestartAltIcon />
                                </Button>
                            </span>
                        </Tooltip>
                    </div>
                </div>


                <AssetsList
                    assets={filteredAssets}
                    user={user}
                    onDelete={(asset) => setDeleteItem(asset)}
                    dataLoading={assetsData.isLoading}
                    isPicker={isPicker}
                    isMulti={isMulti}
                    selectedAssets={selectedAssets}
                    onToggleSelect={(assetsToToggle, isBatch = false, isAdding = true) => {
                        setSelectedAssets((prev) => {
                            if (isBatch) {
                                if (isAdding) {
                                    const next = [...prev];
                                    assetsToToggle.forEach(a => {
                                        if (!next.some(x => x._id === a._id)) {
                                            next.push(a);
                                        }
                                    });
                                    return next;
                                } else {
                                    return prev.filter(x => !assetsToToggle.some(y => y._id === x._id));
                                }
                            } else {
                                const asset = assetsToToggle;
                                const exists = prev.some(x => x._id === asset._id);
                                if (exists) {
                                    return prev.filter(x => x._id !== asset._id);
                                } else {
                                    return [...prev, asset];
                                }
                            }
                        });
                    }}
                />
            </div>

            {deleteItem && (
                <ConfirmDelete
                    open={!!deleteItem}
                    onClose={() => setDeleteItem(null)}
                    onConfirm={handleDelete}
                    loading={deleteAsset.isPending}
                />
            )}

            <AssetUploadDialog
                open={dialogOpen}
                onClose={() => setDialogOpen(false)}
                user={user}
            />
        </InnerDashboardLayout>
    );
}

export default page;
