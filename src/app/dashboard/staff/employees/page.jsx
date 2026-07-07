"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  Button, Box, TextField, FormControl, InputLabel,
  Select, MenuItem, Tooltip, InputAdornment, Dialog,
  DialogTitle, DialogContent, DialogActions, Typography
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import StatCard2 from "@/components/shared/StatCard2";
import { useStaffs } from "@/hooks/useStaffs";
import EmployeesTable from "./components/EmployeesTable";
import EmployeeDialog from "./components/EmployeeDialog";

function EmployeesPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { staffsQuery, createStaff, updateStaff, deleteStaff } = useStaffs();

  // ---------- Filters from URL ----------
  const page = useMemo(() => {
    const p = searchParams.get("page");
    const n = p ? parseInt(p, 10) : 1;
    return Number.isNaN(n) || n < 1 ? 1 : n;
  }, [searchParams]);

  const limit = useMemo(() => {
    const l = searchParams.get("limit");
    const n = l ? parseInt(l, 10) : 10;
    return Number.isNaN(n) || n < 1 ? 10 : n;
  }, [searchParams]);

  const searchQuery = searchParams.get("searchQuery") || "";
  const statusFilter = searchParams.get("status") || "";

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);

  const [searchInput, setSearchInput] = useState(searchQuery);

  const updateParams = (updates) => {
    const params = new URLSearchParams(window.location.search);

    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });

    const qs = params.toString();
    router.push(pathname + (qs ? `?${qs}` : ""), { scroll: false });
  };

  // Ensure page=1 & limit=10 params are always present in the URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let updated = false;
    if (!params.has("page")) {
      params.set("page", "1");
      updated = true;
    }
    if (!params.has("limit")) {
      params.set("limit", "10");
      updated = true;
    }
    if (updated) {
      router.push(pathname + "?" + params.toString(), { scroll: false });
    }
  }, [pathname, router]);

  // Sync search input with URL search query changes
  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  // debounce search input -> searchQuery (URL)
  useEffect(() => {
    const t = setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed === searchQuery) return;
      updateParams({ searchQuery: trimmed, page: 1 });
    }, 3000);

    return () => clearTimeout(t);
  }, [searchInput]);

  const queryParams = useMemo(() => ({
    role: "employee",
    page,
    limit,
    ...(searchQuery ? { searchQuery } : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
  }), [page, limit, searchQuery, statusFilter]);

  const staffDataQuery = staffsQuery(queryParams);

  if (staffDataQuery.isError) {
    return <div>Error: {staffDataQuery.error?.message || "Failed to load Employees"}</div>;
  }

  const apiData = staffDataQuery?.data?.data?.data || {
    users: [],
    pagination: { page, limit },
    totalCount: 0,
  };

  const usersList = Array.isArray(apiData?.users) ? apiData.users : [];

  const stats = useMemo(() => {
    const total = apiData?.totalCount ?? 0;
    const active = usersList.filter(u => !!u.active).length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [apiData, usersList]);

  const statsLoading = staffDataQuery.isLoading || staffDataQuery.isRefetching;

  const handleResetFilters = () => {
    setSearchInput("");
    router.push(pathname + "?page=1&limit=10", { scroll: false });
    staffDataQuery.refetch && staffDataQuery.refetch();
  };

  const handlePageChange = (newPage) => {
    updateParams({ page: newPage });
  };

  const handleLimitChange = (newLimit) => {
    updateParams({ limit: newLimit, page: 1 });
  };

  const handleConfirmDelete = () => {
    if (deletingItem) {
      deleteStaff.mutate({ userId: deletingItem._id }, {
        onSuccess: () => {
          setDeletingItem(null);
        }
      });
    }
  };

  return (
    <InnerDashboardLayout>
      <div className="mb-5 flex items-center justify-between flex-col sm:flex-row gap-3">
        <div>
          <h2 className="font-bold text-3xl mt-1">Employees</h2>
          <p className="text-gray-500 text-base">Manage Employees - create and update their profile.</p>
        </div>

        <div className="flex gap-3 justify-start w-full sm:w-auto">
          <Tooltip title="Refresh" arrow>
            <span>
              <Button
                variant="outlined"
                onClick={() => staffDataQuery.refetch && staffDataQuery.refetch()}
                aria-label="Refresh"
                disabled={!!staffDataQuery.isRefetching}
              >
                <RefreshIcon />
              </Button>
            </span>
          </Tooltip>

          <Tooltip title="Add Employee" arrow>
            <span>
              <Button
                variant="outlined"
                sx={{ textTransform: "capitalize" }}
                onClick={() => { setEditingItem(null); setDialogOpen(true); }}
                aria-label="Add Employee"
              >
                <AddIcon />
              </Button>
            </span>
          </Tooltip>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3 mt-5 w-full mb-4">
        <StatCard2 title="Total Employees" value={stats.total} subtitle="All time employees" loading={statsLoading} Icon={AccountCircleIcon} bg="from-purple-800 to-purple-950" />
        <StatCard2 title="Active" value={stats.active} subtitle="Currently active" loading={statsLoading} Icon={CheckCircleIcon} bg="from-purple-500 to-violet-600" />
        <StatCard2 title="Inactive" value={stats.inactive} subtitle="Currently inactive" loading={statsLoading} Icon={CancelIcon} bg="from-zinc-500 to-zinc-600" />
      </div>

      <div className="bg-card p-3 sm:p-6 border border-border rounded-xl w-full">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-2xl">Employee List</h2>
            <p className="text-gray-500 text-sm">View and manage Employees.</p>
          </div>
        </div>

        {/* Search and filter */}
        <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          {/* Search – takes remaining space */}
          <div className="w-full sm:flex-1">
            <TextField
              variant="outlined"
              placeholder="Search employees, IDs, names..."
              size="small"
              fullWidth
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const trimmed = searchInput.trim();
                  updateParams({ searchQuery: trimmed, page: 1 });
                }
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
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "7px",
                  minHeight: 40,
                },
              }}
            />
          </div>

          {/* Status + Reset */}
          <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
            <Box sx={{ minWidth: 180 }}>
              <FormControl
                fullWidth
                variant="outlined"
                size="small"
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "7px" } }}
              >
                <InputLabel id="status-filter-label">Status</InputLabel>
                <Select
                  labelId="status-filter-label"
                  label="Status"
                  value={statusFilter}
                  onChange={(e) => updateParams({ status: e.target.value, page: 1 })}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Tooltip title="Reset filters" arrow>
              <span>
                <Button variant="outlined" onClick={handleResetFilters} sx={{ minHeight: 40, borderRadius: "7px" }}>
                  <RestartAltIcon />
                </Button>
              </span>
            </Tooltip>
          </div>
        </div>

        <EmployeesTable
          apiData={apiData}
          onPageChange={handlePageChange}
          limit={limit}
          setLimit={handleLimitChange}
          dataLoading={staffDataQuery.isLoading}
          onEdit={(e) => { setEditingItem(e); setDialogOpen(true); }}
          onDelete={(e) => setDeletingItem(e)}
        />
      </div>

      <EmployeeDialog
        open={dialogOpen}
        initialData={editingItem}
        onClose={() => { setDialogOpen(false); setEditingItem(null); }}
        createMutation={createStaff}
        updateMutation={updateStaff}
      />

      {deletingItem && (
        <Dialog open={!!deletingItem} onClose={() => setDeletingItem(null)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <WarningAmberIcon color="warning" />
            <Typography variant="h6" fontWeight="bold">Confirm Delete</Typography>
          </DialogTitle>
          <DialogContent>
            Are you sure you want to delete Employee <strong>{deletingItem.name}</strong> ({deletingItem.uniqueId})? This action cannot be undone.
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setDeletingItem(null)} variant="outlined">Cancel</Button>
            <Button
              onClick={handleConfirmDelete}
              variant="contained"
              color="error"
              disabled={deleteStaff.isPending}
              loading={deleteStaff.isPending}
              loadingPosition="start"
            >
              {deleteStaff.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </InnerDashboardLayout>
  );
}

export default function EmployeesPage() {
  return (
    <Suspense fallback={<div>Loading Employees...</div>}>
      <EmployeesPageContent />
    </Suspense>
  );
}
