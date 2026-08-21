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
import { useProjects } from "@/hooks/useProjects";
import { useCities } from "@/hooks/useCities";
import { useLocalities } from "@/hooks/useLocalities";
import ProjectsTable from "./components/ProjectsTable";
import ProjectDrawer from "./components/ProjectDrawer";

function ProjectsPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // ---------- Hooks ----------
  const { projectsQuery, deleteProject } = useProjects();
  const { citiesQuery } = useCities();
  const { localitiesQuery } = useLocalities();

  const citiesData = citiesQuery({ active: "true", limit: 100, page: 1 });
  const citiesList = citiesData?.data?.data?.data?.cities || [];

  // ---------- Drawer States ----------
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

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
  const localityFilter = searchParams.get("locality") || "";
  const activeFilter = searchParams.get("active") || "";

  const [searchInput, setSearchInput] = useState(searchQuery);
  const [deletingItem, setDeletingItem] = useState(null);

  // Fetch localities for selected city filter
  const localitiesData = localitiesQuery({ city: cityFilter, active: "true", limit: 100, page: 1 });
  const localitiesList = localitiesData?.data?.data?.data?.localities || localitiesData?.data?.data || [];

  // ---------- Fetch Data ----------
  const { data: response, isLoading, refetch } = projectsQuery({
    page,
    limit,
    search: searchQuery,
    city: cityFilter,
    locality: localityFilter,
    active: activeFilter
  });

  const responseData = response?.data?.data || {};
  const projectsList = Array.isArray(responseData.projects) ? responseData.projects : [];
  const totalCount = responseData.totalCount || projectsList.length;

  const apiData = { projects: projectsList, pagination: { page, limit }, totalCount };

  const stats = useMemo(() => ({
    total: totalCount,
    active: projectsList.filter((p) => p.active).length,
    inactive: projectsList.filter((p) => !p.active).length,
  }), [projectsList, totalCount]);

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

  const handleConfirmDelete = () => {
    if (deletingItem) {
      deleteProject.mutate({ id: deletingItem._id }, { onSuccess: () => setDeletingItem(null) });
    }
  };

  const handleEdit = (project) => {
    setEditingItem(project);
    setDrawerOpen(true);
  };

  const handleCreate = () => {
    setEditingItem(null);
    setDrawerOpen(true);
  };

  return (
    <InnerDashboardLayout>
      {/* Header */}
      <div className="mb-5 flex items-center justify-between flex-col sm:flex-row gap-3">
        <div>
          <h2 className="font-bold text-3xl mt-1">Projects</h2>
          <p className="text-gray-500 text-base">Manage builder developments and societies portfolios.</p>
        </div>
        <div className="flex gap-3 justify-start w-full sm:w-auto">
          <Tooltip title="Refresh" arrow>
            <span>
              <Button variant="outlined" onClick={() => refetch()} disabled={isLoading}>
                <RefreshIcon />
              </Button>
            </span>
          </Tooltip>
          <Tooltip title="Add Project" arrow>
            <span>
              <Button variant="outlined" onClick={handleCreate}>
                <AddIcon />
              </Button>
            </span>
          </Tooltip>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 sm:gap-3 mt-5 mb-4">
        <StatCard2
          title="Total Projects"
          value={stats.total}
          subtitle="Portfolio"
          loading={isLoading}
          Icon={CategoryIcon}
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
          <h2 className="font-semibold text-2xl">Projects List</h2>
          <p className="text-gray-500 text-sm">View and manage builder projects.</p>
        </div>

        {/* Search + Filters */}
        <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">

          {/* Search box */}
          <div className="w-full sm:flex-1">
            <TextField
              variant="outlined"
              placeholder="Search projects by name or developer..."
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
                onChange={(e) => updateParams({ city: e.target.value, locality: "", page: 1 })}
              >
                <MenuItem value="">All Cities</MenuItem>
                {citiesList.map((c) => (
                  <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Locality Selector */}
            <FormControl variant="outlined" size="small" sx={{ minWidth: 160, "& .MuiOutlinedInput-root": { borderRadius: "7px" } }}>
              <InputLabel>Locality</InputLabel>
              <Select
                label="Locality"
                value={localityFilter}
                disabled={!cityFilter}
                onChange={(e) => updateParams({ locality: e.target.value, page: 1 })}
              >
                <MenuItem value="">All Localities</MenuItem>
                {localitiesList.map((loc) => (
                  <MenuItem key={loc._id} value={loc._id}>{loc.name}</MenuItem>
                ))}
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

        {/* Projects List Table */}
        <ProjectsTable
          apiData={apiData}
          onPageChange={(p) => updateParams({ page: p })}
          limit={limit}
          setLimit={(l) => updateParams({ limit: l, page: 1 })}
          dataLoading={isLoading}
          onEdit={handleEdit}
          onDelete={(project) => setDeletingItem(project)}
        />
      </div>

      {/* CREATE & EDIT DRAWER */}
      <ProjectDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setEditingItem(null);
        }}
        editingProject={editingItem}
      />

      {/* DELETE CONFIRMATION DIALOG */}
      {deletingItem && (
        <Dialog open={!!deletingItem} onClose={() => setDeletingItem(null)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <WarningAmberIcon color="warning" />
            <Typography variant="h6" fontWeight="bold">Confirm Delete</Typography>
          </DialogTitle>
          <DialogContent>
            Are you sure you want to delete project <strong>{deletingItem.name}</strong>? This action cannot be undone.
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setDeletingItem(null)} variant="outlined">Cancel</Button>
            <Button
              onClick={handleConfirmDelete}
              variant="contained"
              color="error"
              disabled={deleteProject.isPending}
            >
              {deleteProject.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </InnerDashboardLayout>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<div>Loading Projects...</div>}>
      <ProjectsPageContent />
    </Suspense>
  );
}
