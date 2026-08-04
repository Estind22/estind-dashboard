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

import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import StatCard2 from "@/components/shared/StatCard2";
import { usePropertyBookings } from "@/hooks/usePropertyBookings";

import PropertyBookingsTable from "./components/PropertyBookingsTable";
import PropertyBookingStatusDialog from "./components/PropertyBookingStatusDialog";

function PropertyBookingsPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // ---------- Hooks ----------
  const { propertyBookingsQuery, updatePropertyBookingStatus } = usePropertyBookings();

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
  const paymentStatusFilter = searchParams.get("paymentStatus") || "";

  const [searchInput, setSearchInput] = useState(searchQuery);

  // ---------- Fetch Data ----------
  const { data: response, isLoading, refetch } = propertyBookingsQuery({
    page,
    limit,
    search: searchQuery,
    paymentStatus: paymentStatusFilter
  });

  const apiData = response?.data?.data || {};
  const bookings = Array.isArray(apiData.bookings) ? apiData.bookings : [];
  const totalCount = apiData.totalCount || 0;

  // ---------- Dialog Actions ----------
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [newPaymentStatus, setNewPaymentStatus] = useState("");
  const [newBookingStatus, setNewBookingStatus] = useState("");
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

  const handleOpenStatusDialog = (booking) => {
    setSelectedBooking(booking);
    setNewPaymentStatus(booking.paymentStatus);
    setNewBookingStatus(booking.property?.bookingStatus || "Available");
    setStatusDialogOpen(true);
  };

  const handleSaveStatus = async () => {
    if (!selectedBooking) return;
    setUpdating(true);
    try {
      await updatePropertyBookingStatus.mutateAsync({
        id: selectedBooking._id,
        data: {
          paymentStatus: newPaymentStatus,
          bookingStatus: newBookingStatus
        }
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
          <h2 className="font-bold text-3xl mt-1">Property Bookings</h2>
          <p className="text-gray-500 text-base">Overview and status control for property token pre-bookings.</p>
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
          title="Total Pre-bookings"
          value={totalCount}
          subtitle="Orders Placed"
          loading={isLoading}
          Icon={ShoppingBagIcon}
          bg="from-slate-700 to-slate-950"
        />
        <StatCard2
          title="Paid Bookings"
          value={bookings.filter(b => b.paymentStatus === "Paid").length}
          subtitle="Revenue Verified"
          loading={isLoading}
          Icon={CheckCircleIcon}
          bg="from-emerald-600 to-emerald-800"
        />
      </div>

      <div className="bg-card p-3 sm:p-6 border border-border rounded-xl w-full">
        <div className="mb-5">
          <h2 className="font-semibold text-2xl">Property Bookings List</h2>
          <p className="text-gray-500 text-sm">View and manage customer reservations.</p>
        </div>

        {/* Filters */}
        <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">

          {/* Search box */}
          <div className="w-full sm:flex-1">
            <TextField
              variant="outlined"
              placeholder="Search by Booking ID, Customer Name or Phone..."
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
            {/* Payment Status Filter */}
            <FormControl variant="outlined" size="small" sx={{ minWidth: 160, "& .MuiOutlinedInput-root": { borderRadius: "7px" } }}>
              <InputLabel>Payment Status</InputLabel>
              <Select
                label="Payment Status"
                value={paymentStatusFilter}
                onChange={(e) => updateParams({ paymentStatus: e.target.value, page: 1 })}
              >
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Paid">Paid</MenuItem>
                <MenuItem value="Failed">Failed</MenuItem>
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
        <PropertyBookingsTable
          bookings={bookings}
          isLoading={isLoading}
          page={page}
          limit={limit}
          handleOpenStatusDialog={handleOpenStatusDialog}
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
      <PropertyBookingStatusDialog
        open={statusDialogOpen}
        onClose={() => setStatusDialogOpen(false)}
        updating={updating}
        newPaymentStatus={newPaymentStatus}
        setNewPaymentStatus={setNewPaymentStatus}
        newBookingStatus={newBookingStatus}
        setNewBookingStatus={setNewBookingStatus}
        onSave={handleSaveStatus}
      />
    </InnerDashboardLayout>
  );
}

export default function PropertyBookingsPage() {
  return (
    <Suspense fallback={<div>Loading Page...</div>}>
      <PropertyBookingsPageContent />
    </Suspense>
  );
}
