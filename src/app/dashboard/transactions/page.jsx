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
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ReceiptIcon from "@mui/icons-material/Receipt";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";

import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import StatCard2 from "@/components/shared/StatCard2";
import { useTransactions } from "@/hooks/useTransactions";

import TransactionsTable from "./components/TransactionsTable";
import TransactionDetailsDialog from "./components/TransactionDetailsDialog";

function TransactionsPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // ---------- Hooks ----------
  const { transactionsQuery } = useTransactions();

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
  const typeFilter = searchParams.get("type") || "";

  const [searchInput, setSearchInput] = useState(searchQuery);

  // ---------- Fetch Data ----------
  const { data: response, isLoading, refetch } = transactionsQuery({
    page,
    limit,
    search: searchQuery,
    type: typeFilter
  });

  const apiData = response?.data?.data || {};
  const transactions = Array.isArray(apiData.transactions) ? apiData.transactions : [];
  const pagination = apiData.pagination || {};
  const totalCount = pagination.total || 0;

  // ---------- Dialog Actions (View Details) ----------
  const [selectedTxn, setSelectedTxn] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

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

  // Stats Calculations
  const totalRevenue = useMemo(() => {
    return transactions.reduce((acc, curr) => acc + (curr.amount || 0), 0);
  }, [transactions]);

  const handleOpenDetails = (txn) => {
    setSelectedTxn(txn);
    setDetailsOpen(true);
  };

  return (
    <InnerDashboardLayout>
      <div className="mb-5 flex items-center justify-between flex-col sm:flex-row gap-3">
        <div>
          <h2 className="font-bold text-3xl mt-1">Platform Transactions</h2>
          <p className="text-gray-500 text-base">View all booking, posting charges, and payment histories.</p>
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
          title="Revenue (Current Page)"
          value={`₹${totalRevenue.toLocaleString("en-IN")}`}
          subtitle="Sum of current page"
          loading={isLoading}
          Icon={MonetizationOnIcon}
          bg="from-slate-700 to-slate-950"
        />
        <StatCard2
          title="Total Transactions"
          value={totalCount}
          subtitle="Transactions found"
          loading={isLoading}
          Icon={ReceiptIcon}
          bg="from-emerald-600 to-emerald-800"
        />
        <StatCard2
          title="Wallet Status"
          value="Razorpay Live"
          subtitle="Active Gateway"
          loading={isLoading}
          Icon={AccountBalanceWalletIcon}
          bg="from-indigo-600 to-indigo-800"
        />
      </div>

      <div className="bg-card p-3 sm:p-6 border border-border rounded-xl w-full">
        <div className="mb-5">
          <h2 className="font-semibold text-2xl">Transaction History</h2>
          <p className="text-gray-500 text-sm">View and manage customer payment transactions.</p>
        </div>

        {/* Filters */}
        <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">

          {/* Search box */}
          <div className="w-full sm:flex-1">
            <TextField
              variant="outlined"
              placeholder="Search by Transaction ID or Payment ID..."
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
            {/* Transaction Type Filter */}
            <FormControl variant="outlined" size="small" sx={{ minWidth: 200, "& .MuiOutlinedInput-root": { borderRadius: "7px" } }}>
              <InputLabel>Transaction Type</InputLabel>
              <Select
                label="Transaction Type"
                value={typeFilter}
                onChange={(e) => updateParams({ type: e.target.value, page: 1 })}
              >
                <MenuItem value="">All Types</MenuItem>
                <MenuItem value="Service Booking">Service Booking</MenuItem>
                <MenuItem value="Property Booking">Property Pre-Booking</MenuItem>
                <MenuItem value="Property Posting Fee">Property Posting Fee</MenuItem>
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
        <TransactionsTable
          transactions={transactions}
          isLoading={isLoading}
          page={page}
          limit={limit}
          onViewDetails={handleOpenDetails}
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

      {/* Transaction Details Dialog */}
      <TransactionDetailsDialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        txn={selectedTxn}
      />
    </InnerDashboardLayout>
  );
}

export default function TransactionsPage() {
  return (
    <Suspense fallback={<div>Loading Page...</div>}>
      <TransactionsPageContent />
    </Suspense>
  );
}
