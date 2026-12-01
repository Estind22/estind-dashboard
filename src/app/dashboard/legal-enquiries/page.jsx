"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tooltip,
  InputAdornment,
  Switch,
  FormControlLabel,
  Box,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import GavelIcon from "@mui/icons-material/Gavel";
import HourglassTopIcon from "@mui/icons-material/HourglassTop";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import FiberNewIcon from "@mui/icons-material/FiberNew";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import StatCard2 from "@/components/shared/StatCard2";
import LegalEnquiriesTable from "./components/LegalEnquiriesTable";
import LegalEnquiryDialog from "./components/LegalEnquiryDialog";
import { useLegalEnquiries } from "@/hooks/useLegalEnquiries";
import { useSettings } from "@/hooks/useSettings";

function LegalEnquiriesPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { legalEnquiriesQuery, updateLegalEnquiry, deleteLegalEnquiry } = useLegalEnquiries();
  const { getSettingQuery, updateSetting } = useSettings();
  const { data: legalSettingRes, isLoading: settingLoading } = getSettingQuery("legal_support_enabled");

  const legalEnabled = legalSettingRes?.data?.data?.value ?? true;

  // URL-synced filters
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

  const [searchInput, setSearchInput] = useState(searchQuery);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [deletingEnquiry, setDeletingEnquiry] = useState(null);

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
    page,
    limit,
    ...(searchQuery ? { searchQuery } : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
  }), [page, limit, searchQuery, statusFilter]);

  const dataQuery = legalEnquiriesQuery(queryParams);
  const resData = dataQuery?.data?.data?.data || dataQuery?.data?.data || {};
  const enquiriesList = Array.isArray(resData.enquiries) ? resData.enquiries : [];
  const totalCount = resData.totalCount ?? enquiriesList.length;
  const stats = resData.stats || {
    total: totalCount,
    newCount: 0,
    inProgressCount: 0,
    completedCount: 0,
  };

  const apiData = { enquiries: enquiriesList, pagination: { page, limit }, totalCount };

  const handleToggleService = (e) => {
    updateSetting.mutate({
      key: "legal_support_enabled",
      value: e.target.checked,
    });
  };

  const handleSaveEnquiry = async (payload) => {
    await updateLegalEnquiry.mutateAsync(payload);
    setSelectedEnquiry(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingEnquiry?._id) return;
    await deleteLegalEnquiry.mutateAsync(deletingEnquiry._id);
    setDeletingEnquiry(null);
  };

  const handleReset = () => {
    setSearchInput("");
    router.push(pathname + "?page=1&limit=10", { scroll: false });
    dataQuery.refetch?.();
  };

  const getStatusChipColor = (status) => {
    switch (status) {
      case "Completed": return "success";
      case "In Progress": return "primary";
      case "Cancelled": return "error";
      default: return "warning";
    }
  };

  const isLoading = dataQuery.isLoading;

  return (
    <InnerDashboardLayout>
      {/* Header + Service Availability Switch */}
      <div className="mb-5 flex items-start sm:items-center justify-between flex-col md:flex-row gap-4">
        <div>
          <h2 className="font-bold text-3xl mt-1">Legal Support Enquiries</h2>
          <p className="text-gray-500 text-base">
            Manage legal service requests, update progress, and upload final agreements to Cloudflare R2.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <Box
            sx={{
              px: 2,
              py: 0.75,
              borderRadius: 2,
              border: 1,
              borderColor: legalEnabled ? "success.main" : "warning.main",
              bgcolor: "background.paper",
              display: "flex",
              alignItems: "center",
              gap: 1.5,
            }}
          >
            <FormControlLabel
              sx={{ m: 0 }}
              control={
                <Switch
                  checked={Boolean(legalEnabled)}
                  onChange={handleToggleService}
                  disabled={settingLoading || updateSetting.isPending}
                  color="success"
                  size="small"
                />
              }
              label={
                <Typography variant="body2" fontWeight="bold">
                  Legal Service:
                </Typography>
              }
            />
            <Chip
              label={legalEnabled ? "ON" : "OFF"}
              size="small"
              color={legalEnabled ? "success" : "warning"}
              sx={{ fontWeight: "bold", height: 22 }}
            />
          </Box>

          <Tooltip title="Refresh" arrow>
            <span>
              <Button
                variant="outlined"
                onClick={() => dataQuery.refetch?.()}
                disabled={isLoading || dataQuery.isFetching}
                loading={isLoading || dataQuery.isFetching}
                sx={{ minHeight: 40, borderRadius: "7px" }}
              >
                <RefreshIcon />
              </Button>
            </span>
          </Tooltip>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 sm:gap-3 mt-5 mb-4">
        <StatCard2
          title="Total Requests"
          value={stats.total}
          subtitle="All legal enquiries"
          loading={isLoading}
          Icon={GavelIcon}
          bg="from-blue-700 to-blue-950"
        />
        <StatCard2
          title="New Requests"
          value={stats.newCount}
          subtitle="Awaiting review"
          loading={isLoading}
          Icon={FiberNewIcon}
          bg="from-amber-600 to-amber-800"
        />
        <StatCard2
          title="In Progress"
          value={stats.inProgressCount}
          subtitle="Drafting / Review"
          loading={isLoading}
          Icon={HourglassTopIcon}
          bg="from-indigo-600 to-indigo-800"
        />
        <StatCard2
          title="Completed"
          value={stats.completedCount}
          subtitle="Docs delivered"
          loading={isLoading}
          Icon={CheckCircleIcon}
          bg="from-emerald-600 to-emerald-800"
        />
      </div>

      {/* Table Card */}
      <div className="bg-card p-3 sm:p-6 border border-border rounded-xl w-full">
        <div className="mb-5">
          <h2 className="font-semibold text-2xl">Enquiry List</h2>
          <p className="text-gray-500 text-sm">
            Review customer legal requests and upload completed documents directly to Cloudflare R2.
          </p>
        </div>

        {/* Search + Filters */}
        <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="w-full sm:flex-1">
            <TextField
              variant="outlined"
              placeholder="Search by customer name, phone, service, or city..."
              size="small"
              fullWidth
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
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
                value={statusFilter}
                onChange={(e) => updateParams({ status: e.target.value, page: 1 })}
              >
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value="New">New</MenuItem>
                <MenuItem value="In Progress">In Progress</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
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

        <LegalEnquiriesTable
          apiData={apiData}
          onPageChange={(p) => updateParams({ page: p })}
          limit={limit}
          setLimit={(l) => updateParams({ limit: l, page: 1 })}
          dataLoading={isLoading}
          onManageClick={(enq) => setSelectedEnquiry(enq)}
          onDeleteClick={(enq) => setDeletingEnquiry(enq)}
          getStatusChipColor={getStatusChipColor}
        />
      </div>

      {/* Manage & Upload Document Dialog */}
      <LegalEnquiryDialog
        open={!!selectedEnquiry}
        enquiry={selectedEnquiry}
        onClose={() => setSelectedEnquiry(null)}
        onSave={handleSaveEnquiry}
        isSaving={updateLegalEnquiry.isPending}
      />

      {/* Delete Confirmation Dialog */}
      {deletingEnquiry && (
        <Dialog open={!!deletingEnquiry} onClose={() => setDeletingEnquiry(null)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <WarningAmberIcon color="warning" />
            <Typography variant="h6" fontWeight="bold">Confirm Delete</Typography>
          </DialogTitle>
          <DialogContent>
            Are you sure you want to delete the legal enquiry for{" "}
            <strong>{deletingEnquiry.serviceTitle}</strong> from{" "}
            <strong>{deletingEnquiry.customer?.name || "Customer"}</strong>?
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setDeletingEnquiry(null)} variant="outlined">
              Cancel
            </Button>
            <Button
              onClick={handleConfirmDelete}
              variant="contained"
              color="error"
              disabled={deleteLegalEnquiry.isPending}
              loading={deleteLegalEnquiry.isPending}
              loadingPosition="start"
            >
              {deleteLegalEnquiry.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </InnerDashboardLayout>
  );
}

export default function LegalEnquiriesDashboardPage() {
  return (
    <Suspense fallback={<div>Loading Legal Enquiries Dashboard...</div>}>
      <LegalEnquiriesPageContent />
    </Suspense>
  );
}
