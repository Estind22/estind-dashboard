"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  Button, TextField, FormControl, InputLabel,
  Select, MenuItem, Tooltip, InputAdornment, Dialog,
  DialogTitle, DialogContent, DialogActions, Typography
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import CategoryIcon from "@mui/icons-material/Category";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import StatCard2 from "@/components/shared/StatCard2";
import { useServiceCategories } from "@/hooks/useServiceCategories";
import { useCities } from "@/hooks/useCities";
import ServiceCategoriesTable from "./components/ServiceCategoriesTable";
import ServiceCategoryDialog from "./components/ServiceCategoryDialog";

function ServiceCategoriesPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { serviceCategoriesQuery, deleteServiceCategory } = useServiceCategories();
  const { citiesQuery } = useCities();

  // Fetch cities for city filter dropdown
  const citiesQueryData = citiesQuery({ page: 1, limit: 50, active: "true" });
  const allCities = citiesQueryData?.data?.data?.data?.cities || [];

  // ---------- URL-synced filters ----------
  const page = useMemo(() => {
    const p = parseInt(searchParams.get("page") || "1", 10);
    return isNaN(p) || p < 1 ? 1 : p;
  }, [searchParams]);

  const limit = useMemo(() => {
    const l = parseInt(searchParams.get("limit") || "10", 10);
    return isNaN(l) || l < 1 ? 10 : l;
  }, [searchParams]);

  const searchQuery = searchParams.get("searchQuery") || "";
  const activeFilter = searchParams.get("active") || "";
  const cityFilter = searchParams.get("city") || "";

  const [searchInput, setSearchInput] = useState(searchQuery);
  const [deletingItem, setDeletingItem] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const updateParams = (updates) => {
    const params = new URLSearchParams(window.location.search);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });
    router.push(pathname + (params.toString() ? `?${params.toString()}` : ""), { scroll: false });
  };

  // Set default page/limit on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let updated = false;
    if (!params.has("page")) { params.set("page", "1"); updated = true; }
    if (!params.has("limit")) { params.set("limit", "10"); updated = true; }
    if (updated) router.push(pathname + "?" + params.toString(), { scroll: false });
  }, [pathname, router]);

  // Sync search input with URL
  useEffect(() => { setSearchInput(searchQuery); }, [searchQuery]);

  // Debounced search → URL
  useEffect(() => {
    const t = setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed === searchQuery) return;
      updateParams({ searchQuery: trimmed, page: 1 });
    }, 500);
    return () => clearTimeout(t);
  }, [searchInput]);

  const queryParams = useMemo(() => ({
    page,
    limit,
    ...(searchQuery ? { search: searchQuery } : {}),
    ...(activeFilter ? { active: activeFilter } : {}),
    ...(cityFilter ? { city: cityFilter } : {}),
  }), [page, limit, searchQuery, activeFilter, cityFilter]);

  const dataQuery = serviceCategoriesQuery(queryParams);

  if (dataQuery.isError) {
    return <div>Error: {dataQuery.error?.message || "Failed to load service categories"}</div>;
  }

  const responseData = dataQuery?.data?.data?.data || {};
  const categoriesList = Array.isArray(responseData.categories) ? responseData.categories : [];
  const totalCount = responseData.pagination?.totalCount || categoriesList.length;

  const apiData = { categories: categoriesList, pagination: { page, limit }, totalCount };

  const stats = useMemo(() => ({
    total: totalCount,
    active: categoriesList.filter(c => c.active).length,
    inactive: categoriesList.filter(c => !c.active).length,
  }), [categoriesList, totalCount]);

  const isLoading = dataQuery.isLoading || dataQuery.isRefetching;

  const handleReset = () => {
    setSearchInput("");
    router.push(pathname + "?page=1&limit=10", { scroll: false });
    dataQuery.refetch?.();
  };

  const handleOpenCreate = () => { setEditingCategory(null); setDialogOpen(true); };
  const handleOpenEdit = (cat) => { setEditingCategory(cat); setDialogOpen(true); };
  const handleCloseDialog = () => { setDialogOpen(false); setEditingCategory(null); };

  const handleConfirmDelete = () => {
    if (deletingItem) {
      deleteServiceCategory.mutate(
        { id: deletingItem._id },
        { onSuccess: () => setDeletingItem(null) }
      );
    }
  };

  return (
    <InnerDashboardLayout>
      {/* Header */}
      <div className="mb-5 flex items-center justify-between flex-col sm:flex-row gap-3">
        <div>
          <h2 className="font-bold text-3xl mt-1">Service Categories</h2>
          <p className="text-gray-500 text-base">Manage top-level service categories.</p>
        </div>
        <div className="flex gap-3 justify-start w-full sm:w-auto">
          <Tooltip title="Refresh" arrow>
            <span>
              <Button variant="outlined" onClick={() => dataQuery.refetch?.()} disabled={isLoading}>
                <RefreshIcon />
              </Button>
            </span>
          </Tooltip>
          <Tooltip title="Add Category" arrow>
            <span>
              <Button variant="outlined" onClick={handleOpenCreate}>
                <AddIcon />
              </Button>
            </span>
          </Tooltip>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 sm:gap-3 mt-5 mb-4">
        <StatCard2 title="Total Categories" value={stats.total} subtitle="All categories" loading={isLoading} Icon={CategoryIcon} bg="from-violet-700 to-violet-950" />
        <StatCard2 title="Active" value={stats.active} subtitle="Live categories" loading={isLoading} Icon={CheckCircleIcon} bg="from-emerald-600 to-emerald-800" />
        <StatCard2 title="Inactive" value={stats.inactive} subtitle="Disabled" loading={isLoading} Icon={CancelIcon} bg="from-zinc-500 to-zinc-700" />
      </div>

      {/* Table card */}
      <div className="bg-card p-3 sm:p-6 border border-border rounded-xl w-full">
        <div className="mb-5">
          <h2 className="font-semibold text-2xl">Category List</h2>
          <p className="text-gray-500 text-sm">View and manage all service categories.</p>
        </div>

        {/* Search + filters */}
        <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="w-full sm:flex-1">
            <TextField
              variant="outlined"
              placeholder="Search categories by name or slug..."
              size="small"
              fullWidth
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") updateParams({ searchQuery: searchInput.trim(), page: 1 });
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: "#9CA3AF" }} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "7px", minHeight: 40 } }}
            />
          </div>

          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            {/* City filter */}
            <FormControl variant="outlined" size="small" sx={{ minWidth: 160, "& .MuiOutlinedInput-root": { borderRadius: "7px" } }}>
              <InputLabel>City</InputLabel>
              <Select
                label="City"
                value={cityFilter}
                onChange={(e) => updateParams({ city: e.target.value, page: 1 })}
              >
                <MenuItem value="">All Cities</MenuItem>
                {allCities.map(city => (
                  <MenuItem key={city._id} value={city._id}>{city.name}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl
              variant="outlined"
              size="small"
              sx={{ minWidth: 140, "& .MuiOutlinedInput-root": { borderRadius: "7px" } }}
            >
              <InputLabel>Status</InputLabel>
              <Select
                label="Status"
                value={activeFilter}
                onChange={(e) => updateParams({ active: e.target.value, page: 1 })}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="true">Active</MenuItem>
                <MenuItem value="false">Inactive</MenuItem>
              </Select>
            </FormControl>

            <Tooltip title="Reset filters" arrow>
              <span>
                <Button variant="outlined" onClick={handleReset} sx={{ minHeight: 40, borderRadius: "7px" }}>
                  <RestartAltIcon />
                </Button>
              </span>
            </Tooltip>
          </div>
        </div>

        <ServiceCategoriesTable
          apiData={apiData}
          onPageChange={(p) => updateParams({ page: p })}
          limit={limit}
          setLimit={(l) => updateParams({ limit: l, page: 1 })}
          dataLoading={dataQuery.isLoading}
          onEdit={handleOpenEdit}
          onDelete={(cat) => setDeletingItem(cat)}
        />
      </div>

      {/* Create / Edit Dialog */}
      <ServiceCategoryDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        editingCategory={editingCategory}
      />

      {/* Delete Confirm Dialog */}
      {deletingItem && (
        <Dialog open={!!deletingItem} onClose={() => setDeletingItem(null)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <WarningAmberIcon color="warning" />
            <Typography variant="h6" fontWeight="bold">Confirm Delete</Typography>
          </DialogTitle>
          <DialogContent>
            Are you sure you want to delete category <strong>{deletingItem.name}</strong>?
            This action cannot be undone and may affect linked subcategories and services.
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setDeletingItem(null)} variant="outlined">Cancel</Button>
            <Button
              onClick={handleConfirmDelete}
              variant="contained"
              color="error"
              disabled={deleteServiceCategory.isPending}
              loading={deleteServiceCategory.isPending}
              loadingPosition="start"
            >
              {deleteServiceCategory.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </InnerDashboardLayout>
  );
}

export default function ServiceCategoriesPage() {
  return (
    <Suspense fallback={<div>Loading Service Categories...</div>}>
      <ServiceCategoriesPageContent />
    </Suspense>
  );
}
