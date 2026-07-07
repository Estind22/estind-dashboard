"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  Button, Box, TextField, Tooltip, InputAdornment
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import DescriptionIcon from "@mui/icons-material/Description";
import UpdateIcon from "@mui/icons-material/Update";

import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import StatCard2 from "@/components/shared/StatCard2";
import { usePolicies } from "@/hooks/usePolicies";
import PoliciesTable from "./components/PoliciesTable";
import PolicyDrawer from "./components/PolicyDrawer";

function PoliciesPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { policiesQuery, createPolicy, updatePolicy } = usePolicies();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Read search parameters from URL
  const searchQuery = searchParams.get("searchQuery") || "";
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

  // Sync search input with URL search query changes
  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  // Debounce search input -> searchQuery (URL)
  useEffect(() => {
    const t = setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed === searchQuery) return;
      updateParams({ searchQuery: trimmed });
    }, 3000);

    return () => clearTimeout(t);
  }, [searchInput]);

  const staffDataQuery = policiesQuery();

  const allPolicies = staffDataQuery?.data?.data?.data || [];

  // Client-side search matching policyName or heading
  const filteredPolicies = useMemo(() => {
    if (!searchQuery) return allPolicies;
    const query = searchQuery.toLowerCase();
    return allPolicies.filter(
      (p) =>
        (p.policyName && p.policyName.toLowerCase().includes(query)) ||
        (p.heading && p.heading.toLowerCase().includes(query))
    );
  }, [allPolicies, searchQuery]);

  const stats = useMemo(() => {
    const total = allPolicies.length;
    const recentlyUpdated = allPolicies.filter((p) => {
      if (!p.lastUpdated) return false;
      const diffTime = Math.abs(new Date() - new Date(p.lastUpdated));
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 30; // updated in last 30 days
    }).length;
    return { total, recentlyUpdated };
  }, [allPolicies]);

  if (staffDataQuery.isError) {
    return (
      <InnerDashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <p className="text-red-500 font-bold">Error: {staffDataQuery.error?.message || "Failed to load Policies"}</p>
        </div>
      </InnerDashboardLayout>
    );
  }

  const handleResetFilters = () => {
    setSearchInput("");
    router.push(pathname, { scroll: false });
    staffDataQuery.refetch && staffDataQuery.refetch();
  };

  const handleOpenEdit = (policy) => {
    setEditingItem(policy);
    setDrawerOpen(true);
  };

  const handleOpenCreate = () => {
    setEditingItem(null);
    setDrawerOpen(true);
  };

  return (
    <InnerDashboardLayout>
      <div className="mb-5 flex items-center justify-between flex-col sm:flex-row gap-3">
        <div>
          <h2 className="font-bold text-3xl mt-1">Policies</h2>
          <p className="text-gray-500 text-base">Manage Policy Documents - create and edit terms & policies.</p>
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

          <Tooltip title="Add Policy" arrow>
            <span>
              <Button
                variant="outlined"
                sx={{ textTransform: "capitalize" }}
                onClick={handleOpenCreate}
                aria-label="Add Policy"
              >
                <AddIcon />
              </Button>
            </span>
          </Tooltip>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3 mt-5 w-full mb-4">
        <StatCard2
          title="Total Policies"
          value={stats.total}
          subtitle="All policy documents"
          loading={staffDataQuery.isLoading}
          Icon={DescriptionIcon}
          bg="from-indigo-800 to-indigo-950"
        />
        <StatCard2
          title="Recently Updated"
          value={stats.recentlyUpdated}
          subtitle="Updated last 30 days"
          loading={staffDataQuery.isLoading}
          Icon={UpdateIcon}
          bg="from-green-500 to-emerald-600"
        />
      </div>

      <div className="bg-card p-3 sm:p-6 border border-border rounded-xl w-full">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-2xl">Policy List</h2>
            <p className="text-gray-500 text-sm">View and manage Policies.</p>
          </div>
        </div>

        {/* Search and filter */}
        <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          {/* Search – takes remaining space */}
          <div className="w-full sm:flex-1">
            <TextField
              variant="outlined"
              placeholder="Search policies by name, heading..."
              size="small"
              fullWidth
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const trimmed = searchInput.trim();
                  updateParams({ searchQuery: trimmed });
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

          {/* Reset button */}
          <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
            <Tooltip title="Reset filters" arrow>
              <span>
                <Button variant="outlined" onClick={handleResetFilters} sx={{ minHeight: 40, borderRadius: "7px" }}>
                  <RestartAltIcon />
                </Button>
              </span>
            </Tooltip>
          </div>
        </div>

        <PoliciesTable
          policies={filteredPolicies}
          dataLoading={staffDataQuery.isLoading}
          onEdit={handleOpenEdit}
        />
      </div>

      <PolicyDrawer
        open={drawerOpen}
        initialData={editingItem}
        onClose={() => { setDrawerOpen(false); setEditingItem(null); }}
        createMutation={createPolicy}
        updateMutation={updatePolicy}
      />
    </InnerDashboardLayout>
  );
}

export default function PoliciesPage() {
  return (
    <Suspense fallback={<div>Loading Policies...</div>}>
      <PoliciesPageContent />
    </Suspense>
  );
}
