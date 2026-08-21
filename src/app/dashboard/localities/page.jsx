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
import MapIcon from "@mui/icons-material/Map";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import StatCard2 from "@/components/shared/StatCard2";
import { useLocalities } from "@/hooks/useLocalities";
import { useCities } from "@/hooks/useCities";
import LocalitiesTable from "./components/LocalitiesTable";
import LocalityDialog from "./components/LocalityDialog";

function LocalitiesPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // ---------- Hooks ----------
  const { localitiesQuery, deleteLocality } = useLocalities();
  const { citiesQuery } = useCities();

  const citiesData = citiesQuery({ active: "true", limit: 100, page: 1 });
  const citiesList = citiesData?.data?.data?.data?.cities || [];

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
  const cityFilter = searchParams.get("city") || "";
  const activeFilter = searchParams.get("active") || "";

  const [searchInput, setSearchInput] = useState(searchQuery);
  const [deletingItem, setDeletingItem] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLocality, setEditingLocality] = useState(null);

  // ---------- Fetch Data ----------
  const { data: response, isLoading, refetch } = localitiesQuery({
    page,
    limit,
    search: searchQuery,
    city: cityFilter,
    active: activeFilter
  });

  const responseData = response?.data?.data || {};
  const localitiesList = Array.isArray(responseData.localities) ? responseData.localities : [];
  const totalCount = responseData.totalCount || localitiesList.length;

  const apiData = { localities: localitiesList, pagination: { page, limit }, totalCount };

  const stats = useMemo(() => ({
    total: totalCount,
    active: localitiesList.filter((l) => l.active).length,
    inactive: localitiesList.filter((l) => !l.active).length,
  }), [localitiesList, totalCount]);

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

  const handleReset = () => {
    setSearchInput("");
    router.push(pathname + "?page=1&limit=10", { scroll: false });
    refetch();
  };

  const handleOpenCreate = () => { setEditingLocality(null); setDialogOpen(true); };
  const handleOpenEdit = (locality) => { setEditingLocality(locality); setDialogOpen(true); };
  const handleCloseDialog = () => { setDialogOpen(false); setEditingLocality(null); };

  const handleConfirmDelete = () => {
    if (deletingItem) {
      deleteLocality.mutate({ id: deletingItem._id }, { onSuccess: () => setDeletingItem(null) });
    }
  };

  return (
    <InnerDashboardLayout>
      {/* Header */}
      <div className="mb-5 flex items-center justify-between flex-col sm:flex-row gap-3">
        <div>
          <h2 className="font-bold text-3xl mt-1">Localities</h2>
          <p className="text-gray-500 text-base">Manage sectors, societies and listing areas.</p>
        </div>
        <div className="flex gap-3 justify-start w-full sm:w-auto">
          <Tooltip title="Refresh" arrow>
            <span>
              <Button variant="outlined" onClick={() => refetch()} disabled={isLoading}>
                <RefreshIcon />
              </Button>
            </span>
          </Tooltip>
          <Tooltip title="Add Locality" arrow>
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
        <StatCard2
          title="Total Localities"
          value={stats.total}
          subtitle="All sectors"
          loading={isLoading}
          Icon={MapIcon}
          bg="from-slate-700 to-slate-950"
        />
        <StatCard2
          title="Active"
          value={stats.active}
          subtitle="Live"
          loading={isLoading}
          Icon={CheckCircleIcon}
          bg="from-emerald-600 to-emerald-800"
        />
        <StatCard2
          title="Inactive"
          value={stats.inactive}
          subtitle="Disabled"
          loading={isLoading}
          Icon={CancelIcon}
          bg="from-zinc-500 to-zinc-700"
        />
      </div>

      <div className="bg-card p-3 sm:p-6 border border-border rounded-xl w-full">
        <div className="mb-5">
          <h2 className="font-semibold text-2xl">Localities List</h2>
          <p className="text-gray-500 text-sm">View sectors mapped to active cities.</p>
        </div>

        {/* Search + Filters */}
        <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">

          {/* Search box */}
          <div className="w-full sm:flex-1">
            <TextField
              variant="outlined"
              placeholder="Search localities by name or slug..."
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
            {/* City Selector */}
            <FormControl variant="outlined" size="small" sx={{ minWidth: 160, "& .MuiOutlinedInput-root": { borderRadius: "7px" } }}>
              <InputLabel>City</InputLabel>
              <Select
                label="City"
                value={cityFilter}
                onChange={(e) => updateParams({ city: e.target.value, page: 1 })}
              >
                <MenuItem value="">All Cities</MenuItem>
                {citiesList.map((c) => (
                  <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Active Status */}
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

        {/* Localities List Table */}
        <LocalitiesTable
          apiData={apiData}
          onPageChange={(p) => updateParams({ page: p })}
          limit={limit}
          setLimit={(l) => updateParams({ limit: l, page: 1 })}
          dataLoading={isLoading}
          onEdit={handleOpenEdit}
          onDelete={(locality) => setDeletingItem(locality)}
        />
      </div>

      {/* CREATE / EDIT DIALOG */}
      <LocalityDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        editingLocality={editingLocality}
      />

      {/* DELETE CONFIRMATION DIALOG */}
      {deletingItem && (
        <Dialog open={!!deletingItem} onClose={() => setDeletingItem(null)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <WarningAmberIcon color="warning" />
            <Typography variant="h6" fontWeight="bold">Confirm Delete</Typography>
          </DialogTitle>
          <DialogContent>
            Are you sure you want to delete locality <strong>{deletingItem.name}</strong>? This action cannot be undone.
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setDeletingItem(null)} variant="outlined">Cancel</Button>
            <Button
              onClick={handleConfirmDelete}
              variant="contained"
              color="error"
              disabled={deleteLocality.isPending}
            >
              {deleteLocality.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </InnerDashboardLayout>
  );
}

export default function LocalitiesPage() {
  return (
    <Suspense fallback={<div>Loading Localities...</div>}>
      <LocalitiesPageContent />
    </Suspense>
  );
}
