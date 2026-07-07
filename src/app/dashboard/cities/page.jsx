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
import LocationCityIcon from "@mui/icons-material/LocationCity";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import StatCard2 from "@/components/shared/StatCard2";
import { useCities } from "@/hooks/useCities";
import CitiesTable from "./components/CitiesTable";
import CityDialog from "./components/CityDialog";

function CitiesPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { citiesQuery, deleteCity } = useCities();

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

  const [searchInput, setSearchInput] = useState(searchQuery);
  const [deletingItem, setDeletingItem] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCity, setEditingCity] = useState(null);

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

  // Debounce search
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
  }), [page, limit, searchQuery, activeFilter]);

  const dataQuery = citiesQuery(queryParams);

  if (dataQuery.isError) {
    return <div>Error: {dataQuery.error?.message || "Failed to load cities"}</div>;
  }

  const citiesData = dataQuery?.data?.data?.data || {};
  const citiesList = Array.isArray(citiesData.cities) ? citiesData.cities : [];
  const totalCount = citiesData.pagination?.totalCount || citiesList.length;

  const apiData = { cities: citiesList, pagination: { page, limit }, totalCount };

  const stats = useMemo(() => ({
    total: totalCount,
    active: citiesList.filter(c => c.active).length,
    inactive: citiesList.filter(c => !c.active).length,
  }), [citiesList, totalCount]);

  const isLoading = dataQuery.isLoading || dataQuery.isRefetching;

  const handleReset = () => {
    setSearchInput("");
    router.push(pathname + "?page=1&limit=10", { scroll: false });
    dataQuery.refetch?.();
  };

  const handleOpenCreate = () => { setEditingCity(null); setDialogOpen(true); };
  const handleOpenEdit = (city) => { setEditingCity(city); setDialogOpen(true); };
  const handleCloseDialog = () => { setDialogOpen(false); setEditingCity(null); };

  const handleConfirmDelete = () => {
    if (deletingItem) {
      deleteCity.mutate({ id: deletingItem._id }, { onSuccess: () => setDeletingItem(null) });
    }
  };

  return (
    <InnerDashboardLayout>
      {/* Header */}
      <div className="mb-5 flex items-center justify-between flex-col sm:flex-row gap-3">
        <div>
          <h2 className="font-bold text-3xl mt-1">Cities</h2>
          <p className="text-gray-500 text-base">Manage service-enabled cities.</p>
        </div>
        <div className="flex gap-3 justify-start w-full sm:w-auto">
          <Tooltip title="Refresh" arrow>
            <span>
              <Button variant="outlined" onClick={() => dataQuery.refetch?.()} disabled={isLoading}>
                <RefreshIcon />
              </Button>
            </span>
          </Tooltip>
          <Tooltip title="Add City" arrow>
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
        <StatCard2 title="Total Cities" value={stats.total} subtitle="All cities" loading={isLoading} Icon={LocationCityIcon} bg="from-blue-700 to-blue-950" />
        <StatCard2 title="Active" value={stats.active} subtitle="Live cities" loading={isLoading} Icon={CheckCircleIcon} bg="from-emerald-600 to-emerald-800" />
        <StatCard2 title="Inactive" value={stats.inactive} subtitle="Disabled cities" loading={isLoading} Icon={CancelIcon} bg="from-zinc-500 to-zinc-700" />
      </div>

      {/* Table card */}
      <div className="bg-card p-3 sm:p-6 border border-border rounded-xl w-full">
        <div className="mb-5">
          <h2 className="font-semibold text-2xl">City List</h2>
          <p className="text-gray-500 text-sm">View and manage all platform cities.</p>
        </div>

        {/* Search + filters */}
        <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="w-full sm:flex-1">
            <TextField
              variant="outlined"
              placeholder="Search cities by name or slug..."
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

          <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
            <FormControl variant="outlined" size="small" sx={{ minWidth: 160, "& .MuiOutlinedInput-root": { borderRadius: "7px" } }}>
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

        <CitiesTable
          apiData={apiData}
          onPageChange={(p) => updateParams({ page: p })}
          limit={limit}
          setLimit={(l) => updateParams({ limit: l, page: 1 })}
          dataLoading={dataQuery.isLoading}
          onEdit={handleOpenEdit}
          onDelete={(c) => setDeletingItem(c)}
        />
      </div>

      {/* Create / Edit Dialog */}
      <CityDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        editingCity={editingCity}
      />

      {/* Delete Confirm Dialog */}
      {deletingItem && (
        <Dialog open={!!deletingItem} onClose={() => setDeletingItem(null)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <WarningAmberIcon color="warning" />
            <Typography variant="h6" fontWeight="bold">Confirm Delete</Typography>
          </DialogTitle>
          <DialogContent>
            Are you sure you want to delete city <strong>{deletingItem.name}</strong>? This action cannot be undone.
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setDeletingItem(null)} variant="outlined">Cancel</Button>
            <Button
              onClick={handleConfirmDelete}
              variant="contained"
              color="error"
              disabled={deleteCity.isPending}
              loading={deleteCity.isPending}
              loadingPosition="start"
            >
              {deleteCity.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </InnerDashboardLayout>
  );
}

export default function CitiesPage() {
  return (
    <Suspense fallback={<div>Loading Cities...</div>}>
      <CitiesPageContent />
    </Suspense>
  );
}
