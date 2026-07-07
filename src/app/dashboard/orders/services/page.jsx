"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  Button, TextField, FormControl, InputLabel, Select, MenuItem,
  Tooltip, InputAdornment, Dialog, DialogTitle, DialogContent,
  DialogActions, Typography, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Stack, TablePagination,
  Divider, Chip, Box, IconButton
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import EditIcon from "@mui/icons-material/Edit";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import CancelIcon from "@mui/icons-material/Cancel";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";

import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import StatCard2 from "@/components/shared/StatCard2";
import TableSkeleton2 from "@/components/shared/TableSkeleton2";
import { useServiceOrders } from "@/hooks/useServiceOrders";
import { useCities } from "@/hooks/useCities";
import { formatDateWithTime, formatRelativeTime } from "@/lib/services/dateFormat";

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

  // UI Status Chips
  const getStatusColor = (status) => {
    switch (status) {
      case "Pending": return "#d97706";
      case "Accepted": return "#2563eb";
      case "In Progress": return "#4f46e5";
      case "Completed": return "#059669";
      case "Cancelled": return "#dc2626";
      default: return "#9ca3af";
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
        <StatCard2
          title="Service Payments"
          value="Prepaid Only"
          subtitle="COD Not Allowed"
          loading={isLoading}
          Icon={HourglassEmptyIcon}
          bg="from-indigo-600 to-indigo-800"
        />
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
        <TableContainer component={Paper} elevation={0} sx={{ border: 1, borderColor: "grey.200", borderRadius: 3 }}>
          <Table stickyHeader sx={{ minWidth: 650 }}>
            <TableHead sx={{ bgcolor: "grey.50" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>Sr No</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Order ID</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Customer Details</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>City</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Service Items & Status</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Total Price</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Payment Status</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Created At</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>Actions</TableCell>
              </TableRow>
            </TableHead>

            {isLoading ? (
              <TableSkeleton2 rows={5} columns={9} />
            ) : (
              <TableBody>
                {orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 8, color: "text.secondary" }}>
                      No service bookings found.
                    </TableCell>
                  </TableRow>
                ) : (
                  orders.map((order, index) => (
                    <TableRow key={order._id} hover>
                      <TableCell>
                        {(page - 1) * limit + index + 1}
                      </TableCell>

                      <TableCell sx={{ fontMono: "true", fontWeight: 700 }}>
                        {order.orderId}
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" fontWeight="700">{order.customer?.name || "-"}</Typography>
                        <Typography variant="caption" color="text.secondary">{order.customer?.phone || "-"}</Typography>
                      </TableCell>

                      <TableCell>{order.city?.name || "-"}</TableCell>

                      <TableCell>
                        <Stack spacing={1}>
                          {order.items?.map((item) => (
                            <Stack
                              key={item._id}
                              direction="row"
                              spacing={1.5}
                              alignItems="center"
                              justifyContent="space-between"
                              sx={{ p: 1, border: 1, borderColor: "grey.100", borderRadius: 2, bgcolor: "grey.50/50" }}
                            >
                              <Typography variant="caption" fontWeight="600">
                                {item.service?.name} (x{item.quantity})
                              </Typography>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <Chip
                                  size="small"
                                  label={item.orderStatus}
                                  sx={{
                                    backgroundColor: getStatusColor(item.orderStatus),
                                    color: "#fff",
                                    fontWeight: 600,
                                    fontSize: 9,
                                    height: 18
                                  }}
                                />
                                <IconButton size="small" onClick={() => handleOpenStatusDialog(order, item)}>
                                  <EditIcon sx={{ fontSize: 13 }} />
                                </IconButton>
                              </Stack>
                            </Stack>
                          ))}
                        </Stack>
                      </TableCell>

                      <TableCell sx={{ fontWeight: 800 }}>₹{order.total}</TableCell>

                      <TableCell>
                        <Chip
                          label={order.paymentStatus}
                          size="small"
                          sx={{
                            backgroundColor: order.paymentStatus === "Paid" ? "#059669" : order.paymentStatus === "Failed" ? "#dc2626" : "#d97706",
                            color: "#fff",
                            fontWeight: 600,
                          }}
                        />
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col">
                          <Tooltip title={formatDateWithTime(order?.createdAt) || ""} arrow>
                            <span className="text-sm font-medium">{formatRelativeTime(order?.createdAt) || "-"}</span>
                          </Tooltip>
                          <span className="text-xs text-gray-400">created</span>
                        </div>
                      </TableCell>

                      <TableCell align="right">
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => handleOpenStatusDialog(order, null)}
                          sx={{ textTransform: "none", fontSize: 11, borderRadius: "6px" }}
                        >
                          Payment Setup
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            )}
          </Table>
        </TableContainer>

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
      <Dialog open={statusDialogOpen} onClose={() => setStatusDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle fontWeight="bold">Update Booking Parameters</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={3} sx={{ pt: 1 }}>
            
            {/* If specific item is selected, allow updating its orderStatus */}
            {selectedItemId && (
              <FormControl size="small" fullWidth>
                <InputLabel>Order Status</InputLabel>
                <Select
                  value={newOrderStatus}
                  label="Order Status"
                  onChange={(e) => setNewOrderStatus(e.target.value)}
                >
                  <MenuItem value="Pending">Pending</MenuItem>
                  <MenuItem value="Accepted">Accepted</MenuItem>
                  <MenuItem value="In Progress">In Progress</MenuItem>
                  <MenuItem value="Completed">Completed</MenuItem>
                  <MenuItem value="Cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
            )}

            {/* Always allow updating parent order paymentStatus */}
            <FormControl size="small" fullWidth>
              <InputLabel>Payment Status</InputLabel>
              <Select
                value={newPaymentStatus}
                label="Payment Status"
                onChange={(e) => setNewPaymentStatus(e.target.value)}
              >
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Paid">Paid</MenuItem>
                <MenuItem value="Failed">Failed</MenuItem>
              </Select>
            </FormControl>

          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={() => setStatusDialogOpen(false)} disabled={updating} variant="outlined">
            Cancel
          </Button>
          <Button onClick={handleSaveStatus} disabled={updating} variant="contained" sx={{ bgcolor: "black", "&:hover": { bgcolor: "zinc-900" } }}>
            {updating ? "Saving..." : "Save Changes"}
          </Button>
        </DialogActions>
      </Dialog>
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
