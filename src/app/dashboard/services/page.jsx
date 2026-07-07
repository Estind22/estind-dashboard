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
import BuildIcon from "@mui/icons-material/Build";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import StatCard2 from "@/components/shared/StatCard2";
import { useServices } from "@/hooks/useServices";
import { useServiceCategories } from "@/hooks/useServiceCategories";
import { useServiceSubcategories } from "@/hooks/useServiceSubcategories";
import ServicesTable from "./components/ServicesTable";
import ServiceDrawer from "./components/ServiceDrawer";

function ServicesPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { servicesQuery, deleteService } = useServices();

  const { serviceCategoriesQuery } = useServiceCategories();
  const { serviceSubcategoriesQuery } = useServiceSubcategories();

  // ---------- Filters from URL ----------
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
  const subcategoryFilter = searchParams.get("subcategory") || "";

  const [searchInput, setSearchInput] = useState(searchQuery);
  const [deletingItem, setDeletingItem] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);

  // Lists for selectors
  const categoriesData = serviceCategoriesQuery({ page: 1, limit: 50, active: "true" });
  const allCategories = categoriesData?.data?.data?.data?.categories || [];

  const subcategoriesData = serviceSubcategoriesQuery({ page: 1, limit: 50, active: "true" });
  const allSubcategories = subcategoriesData?.data?.data?.data?.subcategories || [];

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
    ...(subcategoryFilter ? { subcategory: subcategoryFilter } : {}),
  }), [page, limit, searchQuery, activeFilter, categoryFilter, subcategoryFilter]);

  const dataQuery = servicesQuery(queryParams);

  if (dataQuery.isError) {
    return <div>Error: {dataQuery.error?.message || "Failed to load services"}</div>;
  }

  const responseData = dataQuery?.data?.data?.data || {};
  const servicesList = Array.isArray(responseData.services) ? responseData.services : [];
  const totalCount = responseData.pagination?.totalCount || servicesList.length;

  const apiData = { services: servicesList, pagination: { page, limit }, totalCount };

  const stats = useMemo(() => ({
    total: totalCount,
    active: servicesList.filter(s => s.active).length,
    inactive: servicesList.filter(s => !s.active).length,
  }), [servicesList, totalCount]);

  const isLoading = dataQuery.isLoading || dataQuery.isRefetching;

  const handleReset = () => {
    setSearchInput("");
    router.push(pathname + "?page=1&limit=10", { scroll: false });
    dataQuery.refetch?.();
  };

  const handleOpenCreate = () => { setEditingService(null); setDrawerOpen(true); };
  const handleOpenEdit = (service) => { setEditingService(service); setDrawerOpen(true); };
  const handleCloseDrawer = () => { setDrawerOpen(false); setEditingService(null); };

  const handleConfirmDelete = () => {
    if (deletingItem) {
      deleteService.mutate({ id: deletingItem._id }, { onSuccess: () => setDeletingItem(null) });
    }
  };

  return (
    <InnerDashboardLayout>
      <div className="mb-5 flex items-center justify-between flex-col sm:flex-row gap-3">
        <div>
          <h2 className="font-bold text-3xl mt-1">Services</h2>
          <p className="text-gray-500 text-base">Manage platform services and pricing rules.</p>
        </div>
        <div className="flex gap-3 justify-start w-full sm:w-auto">
          <Tooltip title="Refresh" arrow>
            <span>
              <Button variant="outlined" onClick={() => dataQuery.refetch?.()} disabled={isLoading}>
                <RefreshIcon />
              </Button>
            </span>
          </Tooltip>
          <Tooltip title="Add Service" arrow>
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
        <StatCard2 title="Total Services" value={stats.total} subtitle="All services" loading={isLoading} Icon={BuildIcon} bg="from-amber-700 to-amber-950" />
        <StatCard2 title="Active" value={stats.active} subtitle="Live" loading={isLoading} Icon={CheckCircleIcon} bg="from-emerald-600 to-emerald-800" />
        <StatCard2 title="Inactive" value={stats.inactive} subtitle="Disabled" loading={isLoading} Icon={CancelIcon} bg="from-zinc-500 to-zinc-700" />
      </div>

      <div className="bg-card p-3 sm:p-6 border border-border rounded-xl w-full">
        <div className="mb-5">
          <h2 className="font-semibold text-2xl">Service List</h2>
          <p className="text-gray-500 text-sm">View and manage all services.</p>
        </div>

        {/* Filters */}
        <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="w-full sm:flex-1">
            <TextField
              variant="outlined"
              placeholder="Search services by name or description..."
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
            {/* Category */}
            <FormControl variant="outlined" size="small" sx={{ minWidth: 160, "& .MuiOutlinedInput-root": { borderRadius: "7px" } }}>
              <InputLabel>Category</InputLabel>
              <Select
                label="Category"
                value={categoryFilter}
                onChange={(e) => updateParams({ category: e.target.value, page: 1, subcategory: "" })}
              >
                <MenuItem value="">All Categories</MenuItem>
                {allCategories.map(c => (
                  <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Subcategory */}
            <FormControl variant="outlined" size="small" sx={{ minWidth: 160, "& .MuiOutlinedInput-root": { borderRadius: "7px" } }}>
              <InputLabel>Subcategory</InputLabel>
              <Select
                label="Subcategory"
                value={subcategoryFilter}
                onChange={(e) => updateParams({ subcategory: e.target.value, page: 1 })}
              >
                <MenuItem value="">All Subcategories</MenuItem>
                {allSubcategories
                  .filter(sub => !categoryFilter || sub.categories.some(c => (c._id || c) === categoryFilter))
                  .map(sub => (
                    <MenuItem key={sub._id} value={sub._id}>{sub.name}</MenuItem>
                  ))
                }
              </Select>
            </FormControl>

            {/* Status */}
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

        <ServicesTable
          apiData={apiData}
          onPageChange={(p) => updateParams({ page: p })}
          limit={limit}
          setLimit={(l) => updateParams({ limit: l, page: 1 })}
          dataLoading={dataQuery.isLoading}
          onEdit={handleOpenEdit}
          onDelete={(s) => setDeletingItem(s)}
        />
      </div>

      <ServiceDrawer
        open={drawerOpen}
        onClose={handleCloseDrawer}
        editingService={editingService}
      />

      {deletingItem && (
        <Dialog open={!!deletingItem} onClose={() => setDeletingItem(null)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <WarningAmberIcon color="warning" />
            <Typography variant="h6" fontWeight="bold">Confirm Delete</Typography>
          </DialogTitle>
          <DialogContent>
            Are you sure you want to delete service <strong>{deletingItem.name}</strong>? This action cannot be undone.
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setDeletingItem(null)} variant="outlined">Cancel</Button>
            <Button
              onClick={handleConfirmDelete}
              variant="contained"
              color="error"
              disabled={deleteService.isPending}
              loading={deleteService.isPending}
              loadingPosition="start"
            >
              {deleteService.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </InnerDashboardLayout>
  );
}

export default function ServicesPage() {
  return (
    <Suspense fallback={<div>Loading Services...</div>}>
      <ServicesPageContent />
    </Suspense>
  );
}
