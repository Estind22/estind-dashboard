"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  Button, TextField, FormControl, InputLabel, Select, MenuItem,
  Tooltip, InputAdornment, TablePagination
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";

import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import StatCard2 from "@/components/shared/StatCard2";
import { useServiceOrders } from "@/hooks/useServiceOrders";
import { useCities } from "@/hooks/useCities";

import ServiceOrdersTable from "./components/ServiceOrdersTable";
import StatusUpdateDialog from "./components/StatusUpdateDialog";
import OrderDetailsDialog from "./components/OrderDetailsDialog";

function ServiceOrdersPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // ---------- Hooks ----------
  const { serviceOrdersQuery, updateOrderStatus } = useServiceOrders();
  const { citiesQuery } = useCities();
  const citiesData = citiesQuery({ active: "true" });
  const citiesList = citiesData?.data?.data?.cities || [];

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
  const statusFilter = searchParams.get("status") || "";
  const cityFilter = searchParams.get("city") || "";

  const [searchInput, setSearchInput] = useState(searchQuery);

  // ---------- Fetch Data ----------
  const { data: response, isLoading, refetch } = serviceOrdersQuery({
    page,
    limit,
    search: searchQuery,
    status: statusFilter,
    city: cityFilter
  });

  const apiData = response?.data?.data || {};
  const orders = Array.isArray(apiData.orders) ? apiData.orders : [];
  const totalCount = apiData.totalCount || 0;

  // ---------- Dialog Actions (Edit status per item) ----------
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedItemId, setSelectedItemId] = useState("");
  const [newOrderStatus, setNewOrderStatus] = useState("");
  const [newPaymentStatus, setNewPaymentStatus] = useState("");
  const [updating, setUpdating] = useState(false);

  // ---------- Dialog Actions (View complete order details) ----------
  const [viewOrder, setViewOrder] = useState(null);
  const [viewOrderDialogOpen, setViewOrderDialogOpen] = useState(false);

  // Sync search input with URL changes
  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  // Automatically initialize page and limit in URL if not present
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    let needsUpdate = false;
    if (!params.has("page")) {
      params.set("page", "1");
      needsUpdate = true;
    }
    if (!params.has("limit")) {
      params.set("limit", "10");
      needsUpdate = true;
    }
    if (needsUpdate) {
      router.replace(`${pathname}?${params.toString()}`);
    }
  }, [searchParams, pathname, router]);

  // ---------- Filter helper updates ----------
  const updateParams = (updates) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === undefined || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    if (!updates.page) {
      params.set("page", "1");
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleReset = () => {
    setSearchInput("");
    router.push(pathname);
  };

  const handleOpenStatusDialog = (order, item = null) => {
    setSelectedOrder(order);
    if (item) {
      setSelectedItemId(item._id);
      setNewOrderStatus(item.orderStatus);
    } else {
      setSelectedItemId("");
      setNewOrderStatus("");
    }
    setNewPaymentStatus(order.paymentStatus);
    setStatusDialogOpen(true);
  };

  const handleSaveStatus = async () => {
    if (!selectedOrder) return;
    setUpdating(true);
    try {
      const payload = {
        paymentStatus: newPaymentStatus
      };
      if (selectedItemId) {
        payload.itemId = selectedItemId;
        payload.orderStatus = newOrderStatus;
      }
      await updateOrderStatus.mutateAsync({
        id: selectedOrder._id,
        data: payload
      });
      setStatusDialogOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <InnerDashboardLayout>
      <div className="mb-5 flex items-center justify-between flex-col sm:flex-row gap-3">
        <div>
          <h2 className="font-bold text-3xl mt-1">Service Orders</h2>
          <p className="text-gray-500 text-base">Overview and process control for booking packages.</p>
        </div>
        <div className="flex gap-3 justify-start w-full sm:w-auto">
          <Tooltip title="Refresh" arrow>
            <span>
              <Button variant="outlined" onClick={() => refetch()} disabled={isLoading}>
                <RefreshIcon />
              </Button>
            </span>
          </Tooltip>
        </div>
      </div>
      {/* Stats Cards Block */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 sm:gap-3 mt-5 mb-4">
        <StatCard2
          title="Total Service Bookings"
          value={totalCount}
          subtitle="Orders Placed"
          loading={isLoading}
          Icon={ShoppingBagIcon}
          bg="from-slate-700 to-slate-950"
        />
        <StatCard2
          title="Active Cities"
          value={citiesList.length}
          subtitle="Coverage areas"
          loading={isLoading}
          Icon={CheckCircleIcon}
          bg="from-emerald-600 to-emerald-800"
        />
        {/* <StatCard2
          title="Service Payments"
          value="Prepaid Only"
          subtitle="COD Not Allowed"
          loading={isLoading}
          Icon={HourglassEmptyIcon}
          bg="from-indigo-600 to-indigo-800"
        /> */}
      </div>

      <div className="bg-card p-3 sm:p-6 border border-border rounded-xl w-full">
        <div className="mb-5">
          <h2 className="font-semibold text-2xl">Service Bookings List</h2>
          <p className="text-gray-500 text-sm">View and manage customer bookings.</p>
        </div>

        {/* Filters */}
        <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">

          {/* Search box */}
          <div className="w-full sm:flex-1">
            <TextField
              variant="outlined"
              placeholder="Search by Order ID, Customer Name or Phone..."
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
            {/* City Filter */}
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

            {/* Status Filter */}
            <FormControl variant="outlined" size="small" sx={{ minWidth: 160, "& .MuiOutlinedInput-root": { borderRadius: "7px" } }}>
              <InputLabel>Item Status</InputLabel>
              <Select
                label="Item Status"
                value={statusFilter}
                onChange={(e) => updateParams({ status: e.target.value, page: 1 })}
              >
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Accepted">Accepted</MenuItem>
                <MenuItem value="In Progress">In Progress</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>

            {/* Reset Filters button */}
            <Tooltip title="Reset filters" arrow>
              <span>
                <Button variant="outlined" onClick={handleReset} sx={{ minHeight: 40, borderRadius: "7px" }}>
                  <RestartAltIcon />
                </Button>
              </span>
            </Tooltip>
          </div>

        </div>

        {/* Data Table */}
        <ServiceOrdersTable
          orders={orders}
          isLoading={isLoading}
          page={page}
          limit={limit}
          handleOpenStatusDialog={handleOpenStatusDialog}
          onRowClick={(order) => {
            setViewOrder(order);
            setViewOrderDialogOpen(true);
          }}
        />

        {/* Table Pagination */}
        <TablePagination
          component="div"
          count={totalCount}
          page={page - 1}
          onPageChange={(_, p) => updateParams({ page: p + 1 })}
          rowsPerPage={limit}
          rowsPerPageOptions={[5, 10, 25, 50]}
          onRowsPerPageChange={(e) => updateParams({ limit: parseInt(e.target.value, 10), page: 1 })}
        />
      </div>

      {/* STATUS UPDATE DIALOG */}
      <StatusUpdateDialog
        open={statusDialogOpen}
        onClose={() => setStatusDialogOpen(false)}
        updating={updating}
        selectedItemId={selectedItemId}
        newOrderStatus={newOrderStatus}
        setNewOrderStatus={setNewOrderStatus}
        newPaymentStatus={newPaymentStatus}
        setNewPaymentStatus={setNewPaymentStatus}
        onSave={handleSaveStatus}
      />

      {/* VIEW ORDER DETAILS DIALOG */}
      <OrderDetailsDialog
        open={viewOrderDialogOpen}
        onClose={() => setViewOrderDialogOpen(false)}
        order={viewOrder}
      />
    </InnerDashboardLayout>
  );
}

export default function ServiceOrdersPage() {
  return (
    <Suspense fallback={<div>Loading Page...</div>}>
      <ServiceOrdersPageContent />
    </Suspense>
  );
}
