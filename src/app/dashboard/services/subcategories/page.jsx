"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  Button, TextField, FormControl, InputLabel, Select, MenuItem,
  Tooltip, InputAdornment, Dialog, DialogTitle, DialogContent,
  DialogActions, Typography
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import StatCard2 from "@/components/shared/StatCard2";
import { useServiceSubcategories } from "@/hooks/useServiceSubcategories";
import { useServiceCategories } from "@/hooks/useServiceCategories";
import { useCities } from "@/hooks/useCities";
import ServiceSubcategoriesTable from "./components/ServiceSubcategoriesTable";
import ServiceSubcategoryDialog from "./components/ServiceSubcategoryDialog";

function ServiceSubcategoriesPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { serviceSubcategoriesQuery, deleteServiceSubcategory } = useServiceSubcategories();
  const { serviceCategoriesQuery } = useServiceCategories();
  const { citiesQuery } = useCities();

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
  const categoryFilter = searchParams.get("category") || "";
  const cityFilter = searchParams.get("city") || "";

  const [searchInput, setSearchInput] = useState(searchQuery);
  const [deletingItem, setDeletingItem] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSubcategory, setEditingSubcategory] = useState(null);

  // Fetch all categories for filter dropdown (max 50) - fetch both active and inactive
  const categoriesData = serviceCategoriesQuery({ page: 1, limit: 50 });
  const allCategories = categoriesData?.data?.data?.data?.categories || [];

  // Fetch all cities for filter dropdown (max 100)
  const citiesQueryData = citiesQuery({ page: 1, limit: 100 });
  const allCities = citiesQueryData?.data?.data?.data?.cities || [];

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

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let updated = false;
    if (!params.has("page")) { params.set("page", "1"); updated = true; }
    if (!params.has("limit")) { params.set("limit", "10"); updated = true; }
    if (updated) router.push(pathname + "?" + params.toString(), { scroll: false });
  }, [pathname, router]);

  useEffect(() => { setSearchInput(searchQuery); }, [searchQuery]);

  useEffect(() => {
    const t = setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed === searchQuery) return;
      updateParams({ searchQuery: trimmed, page: 1 });
    }, 500);
    return () => clearTimeout(t);
  }, [searchInput]);

  const queryParams = useMemo(() => ({
    page, limit,
    ...(searchQuery ? { search: searchQuery } : {}),
    ...(activeFilter ? { active: activeFilter } : {}),
    ...(categoryFilter ? { category: categoryFilter } : {}),
    ...(cityFilter ? { city: cityFilter } : {}),
  }), [page, limit, searchQuery, activeFilter, categoryFilter, cityFilter]);

  const dataQuery = serviceSubcategoriesQuery(queryParams);

  if (dataQuery.isError) {
    return <div>Error: {dataQuery.error?.message || "Failed to load subcategories"}</div>;
  }

  const responseData = dataQuery?.data?.data?.data || {};
  const subcategoriesList = Array.isArray(responseData.subcategories) ? responseData.subcategories : [];
  const totalCount = responseData.pagination?.totalCount || subcategoriesList.length;

  const apiData = { subcategories: subcategoriesList, pagination: { page, limit }, totalCount };

  const stats = useMemo(() => ({
    total: totalCount,
    active: subcategoriesList.filter(s => s.active).length,
    inactive: subcategoriesList.filter(s => !s.active).length,
  }), [subcategoriesList, totalCount]);

  const isLoading = dataQuery.isLoading || dataQuery.isRefetching;

  const handleReset = () => {
    setSearchInput("");
    router.push(pathname + "?page=1&limit=10", { scroll: false });
    dataQuery.refetch?.();
  };

  const handleOpenCreate = () => { setEditingSubcategory(null); setDialogOpen(true); };
  const handleOpenEdit = (sub) => { setEditingSubcategory(sub); setDialogOpen(true); };
  const handleCloseDialog = () => { setDialogOpen(false); setEditingSubcategory(null); };

  const handleConfirmDelete = () => {
    if (deletingItem) {
      deleteServiceSubcategory.mutate(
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
          <h2 className="font-bold text-3xl mt-1">Service Subcategories</h2>
          <p className="text-gray-500 text-base">Manage subcategories under service categories.</p>
        </div>
        <div className="flex gap-3 justify-start w-full sm:w-auto">
          <Tooltip title="Refresh" arrow>
            <span>
              <Button variant="outlined" onClick={() => dataQuery.refetch?.()} disabled={isLoading}>
                <RefreshIcon />
              </Button>
            </span>
          </Tooltip>
          <Tooltip title="Add Subcategory" arrow>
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
        <StatCard2 title="Total Subcategories" value={stats.total} subtitle="All subcategories" loading={isLoading} Icon={AccountTreeIcon} bg="from-indigo-700 to-indigo-950" />
        <StatCard2 title="Active" value={stats.active} subtitle="Live" loading={isLoading} Icon={CheckCircleIcon} bg="from-emerald-600 to-emerald-800" />
        <StatCard2 title="Inactive" value={stats.inactive} subtitle="Disabled" loading={isLoading} Icon={CancelIcon} bg="from-zinc-500 to-zinc-700" />
      </div>

      {/* Table card */}
      <div className="bg-card p-3 sm:p-6 border border-border rounded-xl w-full">
        <div className="mb-5">
          <h2 className="font-semibold text-2xl">Subcategory List</h2>
          <p className="text-gray-500 text-sm">View and manage all service subcategories.</p>
        </div>

        {/* Search + filters */}
        <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="w-full sm:flex-1">
            <TextField
              variant="outlined"
              placeholder="Search subcategories by name or slug..."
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
            {/* Category filter */}
            <FormControl variant="outlined" size="small" sx={{ minWidth: 160, "& .MuiOutlinedInput-root": { borderRadius: "7px" } }}>
              <InputLabel>Category</InputLabel>
              <Select
                label="Category"
                value={categoryFilter}
                onChange={(e) => updateParams({ category: e.target.value, page: 1 })}
              >
                <MenuItem value="">All Categories</MenuItem>
                {allCategories.map((cat) => (
                  <MenuItem key={cat._id} value={cat._id}>
                    {cat.name} {!cat.active && "(Inactive)"}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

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
                  <MenuItem key={city._id} value={city._id}>
                    {city.name} {!city.active && "(Inactive)"}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Active filter */}
            <FormControl variant="outlined" size="small" sx={{ minWidth: 120, "& .MuiOutlinedInput-root": { borderRadius: "7px" } }}>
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

        <ServiceSubcategoriesTable
          apiData={apiData}
          onPageChange={(p) => updateParams({ page: p })}
          limit={limit}
          setLimit={(l) => updateParams({ limit: l, page: 1 })}
          dataLoading={dataQuery.isLoading}
          onEdit={handleOpenEdit}
          onDelete={(s) => setDeletingItem(s)}
        />
      </div>

      {/* Create / Edit Dialog */}
      <ServiceSubcategoryDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        editingSubcategory={editingSubcategory}
      />

      {/* Delete Confirm */}
      {deletingItem && (
        <Dialog open={!!deletingItem} onClose={() => setDeletingItem(null)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <WarningAmberIcon color="warning" />
            <Typography variant="h6" fontWeight="bold">Confirm Delete</Typography>
          </DialogTitle>
          <DialogContent>
            Are you sure you want to delete subcategory <strong>{deletingItem.name}</strong>?
            This may affect services linked to it.
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setDeletingItem(null)} variant="outlined">Cancel</Button>
            <Button
              onClick={handleConfirmDelete}
              variant="contained"
              color="error"
              disabled={deleteServiceSubcategory.isPending}
              loading={deleteServiceSubcategory.isPending}
              loadingPosition="start"
            >
              {deleteServiceSubcategory.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </InnerDashboardLayout>
  );
}

export default function ServiceSubcategoriesPage() {
  return (
    <Suspense fallback={<div>Loading Subcategories...</div>}>
      <ServiceSubcategoriesPageContent />
    </Suspense>
  );
}
