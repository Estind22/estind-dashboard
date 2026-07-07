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
import BookIcon from "@mui/icons-material/Book";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import toast from "react-hot-toast";

import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import StatCard2 from "@/components/shared/StatCard2";
import { useBlogs } from "@/hooks/useBlogs";
import BlogsTable from "./components/BlogsTable";

function BlogsPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { blogsQuery, deleteBlog } = useBlogs();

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
    page,
    limit,
    status: statusFilter || "all", // "all" to fetch drafts as well
    ...(searchQuery ? { search: searchQuery } : {}),
  }), [page, limit, searchQuery, statusFilter]);

  const staffDataQuery = blogsQuery(queryParams);

  if (staffDataQuery.isError) {
    return <div>Error: {staffDataQuery.error?.message || "Failed to load Blogs"}</div>;
  }

  // Handle various payload structures from API
  const blogsData = staffDataQuery?.data?.data?.data || {};
  const blogsList = Array.isArray(blogsData.blogs) ? blogsData.blogs : [];
  const totalCount = blogsData.pagination?.totalCount || blogsList.length;

  const apiData = {
    blogs: blogsList,
    pagination: { page, limit },
    totalCount
  };

  const stats = useMemo(() => {
    const total = totalCount;
    const published = blogsList.filter(b => b.status === "published").length;
    const drafts = total - published;
    return { total, published, drafts };
  }, [blogsList, totalCount]);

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
      deleteBlog.mutate({ blogId: deletingItem._id }, {
        onSuccess: () => {
          setDeletingItem(null);
        }
      });
    }
  };

  const handleActionToast = () => {
    toast.success("Blog creation and updating will be added in the next phase!");
  };

  return (
    <InnerDashboardLayout>
      <div className="mb-5 flex items-center justify-between flex-col sm:flex-row gap-3">
        <div>
          <h2 className="font-bold text-3xl mt-1">Blogs</h2>
          <p className="text-gray-500 text-base">Manage Blogs - create and update their profiles.</p>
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

          <Tooltip title="Add Blog" arrow>
            <span>
              <Button
                variant="outlined"
                sx={{ textTransform: "capitalize" }}
                onClick={() => router.push("/dashboard/blogs/create")}
                aria-label="Add Blog"
              >
                <AddIcon />
              </Button>
            </span>
          </Tooltip>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3 mt-5 w-full mb-4">
        <StatCard2 title="Total Blogs" value={stats.total} subtitle="All time blogs" loading={statsLoading} Icon={BookIcon} bg="from-rose-800 to-rose-950" />
        <StatCard2 title="Published" value={stats.published} subtitle="Live blogs" loading={statsLoading} Icon={CheckCircleIcon} bg="from-rose-500 to-pink-600" />
        <StatCard2 title="Drafts" value={stats.drafts} subtitle="Work in progress" loading={statsLoading} Icon={CancelIcon} bg="from-stone-500 to-stone-600" />
      </div>

      <div className="bg-card p-3 sm:p-6 border border-border rounded-xl w-full">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-2xl">Blog List</h2>
            <p className="text-gray-500 text-sm">View and manage Blogs.</p>
          </div>
        </div>

        {/* Search and filter */}
        <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          {/* Search – takes remaining space */}
          <div className="w-full sm:flex-1">
            <TextField
              variant="outlined"
              placeholder="Search blogs, title, excerpts..."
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
                  <MenuItem value="published">Published</MenuItem>
                  <MenuItem value="draft">Draft</MenuItem>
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

        <BlogsTable
          apiData={apiData}
          onPageChange={handlePageChange}
          limit={limit}
          setLimit={handleLimitChange}
          dataLoading={staffDataQuery.isLoading}
          onEdit={(blog) => router.push(`/dashboard/blogs/edit/${blog._id}`)}
          onDelete={(e) => setDeletingItem(e)}
        />
      </div>

      {deletingItem && (
        <Dialog open={!!deletingItem} onClose={() => setDeletingItem(null)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <WarningAmberIcon color="warning" />
            <Typography variant="h6" fontWeight="bold">Confirm Delete</Typography>
          </DialogTitle>
          <DialogContent>
            Are you sure you want to delete Blog <strong>{deletingItem.title}</strong>? This action cannot be undone.
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setDeletingItem(null)} variant="outlined">Cancel</Button>
            <Button
              onClick={handleConfirmDelete}
              variant="contained"
              color="error"
              disabled={deleteBlog.isPending}
              loading={deleteBlog.isPending}
              loadingPosition="start"
            >
              {deleteBlog.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </InnerDashboardLayout>
  );
}

export default function BlogsPage() {
  return (
    <Suspense fallback={<div>Loading Blogs...</div>}>
      <BlogsPageContent />
    </Suspense>
  );
}
