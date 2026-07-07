"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  Button, TextField, FormControl, InputLabel,
  Select, MenuItem, Tooltip, InputAdornment, Dialog,
  DialogTitle, DialogContent, DialogActions, Typography
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import PeopleIcon from "@mui/icons-material/People";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import StatCard2 from "@/components/shared/StatCard2";
import { useCustomers } from "@/hooks/useCustomers";
import CustomersTable from "./components/CustomersTable";
import CustomerDialog from "./components/CustomerDialog";

function CustomersPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // ---------- Hooks ----------
  const { customersQuery, deleteCustomer } = useCustomers();

  // ---------- URL Filters ----------
  const page = useMemo(() => {
    const p = parseInt(searchParams.get("page") || "1", 10);
    return isNaN(p) || p < 1 ? 1 : p;
  }, [searchParams]);

  const limit = useMemo(() => {
    const l = parseInt(searchParams.get("limit") || "10", 10);
    return isNaN(l) || l < 1 ? 10 : l;
  }, [searchParams]);

  const searchQuery = searchParams.get("searchQuery") || "";
  const statusFilter = searchParams.get("active") || "";

  const [searchInput, setSearchInput] = useState(searchQuery);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);

  // ---------- Fetch Data ----------
  const { data: response, isLoading, refetch } = customersQuery({
    page,
    limit,
    search: searchQuery,
    active: statusFilter
  });

  const customersList = Array.isArray(response?.customers) ? response.customers : [];
  const totalCount = response?.totalCount || 0;

  const apiData = { customers: customersList, pagination: { page, limit }, totalCount };

  const stats = useMemo(() => ({
    total: totalCount,
    active: customersList.filter((c) => c.active).length,
    blocked: customersList.filter((c) => !c.active).length,
  }), [customersList, totalCount]);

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
      deleteCustomer.mutate({ id: deletingItem._id }, { onSuccess: () => setDeletingItem(null) });
    }
  };

  return (
    <InnerDashboardLayout>
      {/* Header */}
      <div className="mb-5 flex items-center justify-between flex-col sm:flex-row gap-3">
        <div>
          <h2 className="font-bold text-3xl mt-1">Customers</h2>
          <p className="text-gray-500 text-base">Manage registered customer accounts and access privileges.</p>
        </div>
        <div className="flex gap-3 justify-start w-full sm:w-auto">
          <Tooltip title="Refresh Data" arrow>
            <span>
              <Button variant="outlined" onClick={() => refetch()} disabled={isLoading}>
                <RefreshIcon />
              </Button>
            </span>
          </Tooltip>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 sm:gap-3 mt-5 mb-4">
        <StatCard2
          title="Total Customers"
          value={stats.total}
          subtitle="Users Registered"
          loading={isLoading}
          Icon={PeopleIcon}
          bg="from-slate-700 to-slate-950"
        />
        <StatCard2
          title="Active Accounts"
          value={stats.active}
          subtitle="Can Login"
          loading={isLoading}
          Icon={CheckCircleIcon}
          bg="from-emerald-600 to-emerald-800"
        />
        <StatCard2
          title="Blocked Users"
          value={stats.blocked}
          subtitle="Access Disabled"
          loading={isLoading}
          Icon={CancelIcon}
          bg="from-rose-600 to-rose-800"
        />
      </div>

      <div className="bg-card p-3 sm:p-6 border border-border rounded-xl w-full">
        <div className="mb-5">
          <h2 className="font-semibold text-2xl">Registered Customers</h2>
          <p className="text-gray-500 text-sm">View profile listings, search by name or contact, and edit access status.</p>
        </div>

        {/* Search + Filters */}
        <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          {/* Search box */}
          <div className="w-full sm:flex-1">
            <TextField
              variant="outlined"
              placeholder="Search by customer name or phone..."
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

          <div className="flex items-center gap-3 shrink-0 flex-wrap w-full sm:w-auto">
            {/* Status Filter */}
            <FormControl variant="outlined" size="small" sx={{ minWidth: 160, "& .MuiOutlinedInput-root": { borderRadius: "7px" } }}>
              <InputLabel>Status</InputLabel>
              <Select
                label="Status"
                value={statusFilter}
                onChange={(e) => updateParams({ active: e.target.value, page: 1 })}
              >
                <MenuItem value="">All Accounts</MenuItem>
                <MenuItem value="true">Active</MenuItem>
                <MenuItem value="false">Blocked</MenuItem>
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

        {/* Table List */}
        <CustomersTable
          apiData={apiData}
          onPageChange={(p) => updateParams({ page: p })}
          limit={limit}
          setLimit={(l) => updateParams({ limit: l, page: 1 })}
          dataLoading={isLoading}
          onEdit={(cust) => setEditingItem(cust)}
          onDelete={(cust) => setDeletingItem(cust)}
        />
      </div>

      {/* EDIT MODAL DIALOG */}
      <CustomerDialog
        open={!!editingItem}
        onClose={() => setEditingItem(null)}
        customer={editingItem}
      />

      {/* DELETE CONFIRMATION DIALOG */}
      {deletingItem && (
        <Dialog open={!!deletingItem} onClose={() => setDeletingItem(null)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <WarningAmberIcon color="warning" />
            <Typography variant="h6" fontWeight="bold">Confirm Delete</Typography>
          </DialogTitle>
          <DialogContent>
            Are you sure you want to delete customer account for <strong>{deletingItem.name}</strong>? This will permanently erase their profile.
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setDeletingItem(null)} variant="outlined">Cancel</Button>
            <Button
              onClick={handleConfirmDelete}
              variant="contained"
              color="error"
              disabled={deleteCustomer.isPending}
            >
              {deleteCustomer.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </InnerDashboardLayout>
  );
}

export default function CustomersPage() {
  return (
    <Suspense fallback={<div>Loading Customers...</div>}>
      <Suspense fallback={<div>Loading Page...</div>}>
        <CustomersPageContent />
      </Suspense>
    </Suspense>
  );
}
