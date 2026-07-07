"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  Button, Select, MenuItem, Tooltip, Dialog, Chip,
  DialogTitle, DialogContent, DialogActions, Typography, Box, List, ListItem, ListItemButton, ListItemText, Divider, FormControl, InputLabel
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import SwapVertIcon from "@mui/icons-material/SwapVert";

import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import { useGroups } from "@/hooks/useGroups";
import { useCities } from "@/hooks/useCities";
import GroupsTable from "./components/GroupsTable";
import GroupDrawer from "./components/GroupDrawer";
import ReorderGroupsDialog from "./components/ReorderGroupsDialog";

function GroupsPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // ---------- Hooks ----------
  const { groupsQuery, deleteGroup } = useGroups();
  const { citiesQuery } = useCities();

  // Fetch all cities (even inactive)
  const citiesData = citiesQuery({ page: 1, limit: 100 });
  const citiesList = citiesData?.data?.data?.data?.cities || [];

  // ---------- Drawer & Dialog States ----------
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [reorderDialogOpen, setReorderDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // ---------- URL Filters ----------
  const selectedCityId = searchParams.get("city") || "";

  const page = useMemo(() => {
    const p = parseInt(searchParams.get("page") || "1", 10);
    return isNaN(p) || p < 1 ? 1 : p;
  }, [searchParams]);

  const limit = useMemo(() => {
    const l = parseInt(searchParams.get("limit") || "10", 10);
    return isNaN(l) || l < 1 ? 10 : l;
  }, [searchParams]);

  const activeFilter = searchParams.get("active") || "";

  const [deletingItem, setDeletingItem] = useState(null);

  // Auto-select first city if none specified in URL parameters
  useEffect(() => {
    if (!selectedCityId && citiesList.length > 0) {
      const params = new URLSearchParams(window.location.search);
      params.set("city", citiesList[0]._id);
      params.set("page", "1");
      params.set("limit", "10");
      router.push(pathname + "?" + params.toString(), { scroll: false });
    }
  }, [citiesList, selectedCityId, pathname, router]);

  // ---------- Fetch Data ----------
  const { data: response, isLoading, refetch } = groupsQuery({
    city: selectedCityId,
    page,
    limit,
    active: activeFilter
  });

  const responseData = response || {};
  const groupsList = Array.isArray(responseData.groups) ? responseData.groups : [];
  const totalCount = responseData.totalCount || 0;

  const apiData = { groups: groupsList, pagination: { page, limit }, totalCount };

  // Fetch all groups for this city (unpaginated) specifically to reorder them
  const reorderDataQuery = groupsQuery({ city: selectedCityId, limit: 100 });
  const allGroupsForCity = reorderDataQuery?.data?.groups || [];

  const selectedCityObj = useMemo(() => {
    return citiesList.find((c) => c._id === selectedCityId);
  }, [citiesList, selectedCityId]);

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

  const handleSelectCity = (cityId) => {
    updateParams({ city: cityId, page: 1 });
  };

  const handleConfirmDelete = () => {
    if (deletingItem) {
      deleteGroup.mutate({ id: deletingItem._id }, { onSuccess: () => setDeletingItem(null) });
    }
  };

  const handleCreate = () => {
    setEditingItem(null);
    setDrawerOpen(true);
  };

  const handleEdit = (group) => {
    setEditingItem(group);
    setDrawerOpen(true);
  };

  return (
    <InnerDashboardLayout>
      {/* Header */}
      <div className="mb-5 flex items-center justify-between flex-col sm:flex-row gap-3">
        <div>
          <h2 className="font-bold text-3xl mt-1">Property Groups</h2>
          <p className="text-gray-500 text-base">Configure dynamic property groups, collections, and scroll components for home screens.</p>
        </div>
        <div className="flex gap-3 justify-start w-full sm:w-auto">
          <Tooltip title="Refresh Data" arrow>
            <span>
              <Button variant="outlined" onClick={() => refetch()} disabled={isLoading}>
                <RefreshIcon />
              </Button>
            </span>
          </Tooltip>
          <Tooltip title="Add Group" arrow>
            <span>
              <Button variant="contained" onClick={handleCreate} disabled={!selectedCityId} >
                <AddIcon sx={{ mr: 1 }} /> Add Group
              </Button>
            </span>
          </Tooltip>
        </div>
      </div>

      {/* Two-Column Side bar view */}
      <div className="flex flex-col md:flex-row gap-6 items-start mt-6 w-full">

        {/* Left Side City Navigation */}
        <Box sx={{ width: { xs: "100%", md: 240 }, bgcolor: "background.paper", borderRadius: 2, border: 1, borderColor: "divider", overflow: "hidden", shrink: 0 }}>
          <div className="bg-foreground text-background p-4 text-center">
            <Typography variant="subtitle2" fontWeight="bold">
              CITIES PORTFOLIO
            </Typography>
          </div>
          <List disablePadding>
            {citiesList.length === 0 ? (
              <Box sx={{ p: 2, textAlign: "center", color: "text.secondary" }}>Loading cities...</Box>
            ) : (
              citiesList.map((c) => {
                const isSelected = c._id === selectedCityId;
                const isInactive = !c.active;
                return (
                  <ListItem disablePadding key={c._id}>
                    <ListItemButton
                      selected={isSelected}
                      onClick={() => handleSelectCity(c._id)}
                      sx={{
                        py: 1.5,
                        px: 2,
                        borderLeft: isSelected ? 4 : 0,
                        borderColor: "primary.main",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                      }}
                    >
                      <ListItemText
                        primary={c.name}
                        primaryTypographyProps={{
                          fontWeight: isSelected ? "bold" : "normal",
                          color: isInactive ? "text.secondary" : "text.primary"
                        }}
                      />
                      {isInactive && (
                        <Chip
                          label="Inactive"
                          size="small"
                          color="error"
                          variant="outlined"
                          sx={{ height: 18, fontSize: 9 }}
                        />
                      )}
                    </ListItemButton>
                  </ListItem>
                );
              })
            )}
          </List>
        </Box>

        {/* Right Side Main list */}
        <div className="flex-1 w-full bg-card p-4 sm:p-6 border border-border rounded-xl">
          <div className="mb-5 flex justify-between items-center flex-wrap gap-2">
            <div>
              <h2 className="font-semibold text-2xl">
                {selectedCityObj ? `${selectedCityObj.name} Groups` : "Select City"}
              </h2>
              <p className="text-gray-500 text-sm">
                Showing {totalCount} groups configured for this city.
              </p>
            </div>

            {/* Reorder and Filter actions */}
            <div className="flex items-center gap-3 shrink-0">
              <Button
                variant="outlined"
                size="small"
                onClick={() => setReorderDialogOpen(true)}
                disabled={!selectedCityId || groupsList.length === 0}
                startIcon={<SwapVertIcon />}
                sx={{ height: 40, borderRadius: "7px" }}
              >
                Reorder List
              </Button>

              <FormControl variant="outlined" size="small" sx={{ minWidth: 120, "& .MuiOutlinedInput-root": { borderRadius: "7px" } }}>
                <InputLabel>Status</InputLabel>
                <Select
                  label="Status"
                  value={activeFilter}
                  onChange={(e) => updateParams({ active: e.target.value, page: 1 })}
                >
                  <MenuItem value="">All Statuses</MenuItem>
                  <MenuItem value="true">Active Only</MenuItem>
                  <MenuItem value="false">Inactive Only</MenuItem>
                </Select>
              </FormControl>
            </div>
          </div>

          <Divider sx={{ mb: 4 }} />

          {/* Table view */}
          <GroupsTable
            apiData={apiData}
            onPageChange={(p) => updateParams({ page: p })}
            limit={limit}
            setLimit={(l) => updateParams({ limit: l, page: 1 })}
            dataLoading={isLoading}
            onEdit={handleEdit}
            onDelete={(group) => setDeletingItem(group)}
          />
        </div>

      </div>

      {/* CREATE & EDIT DRAWER */}
      <GroupDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setEditingItem(null);
        }}
        editingGroup={editingItem}
        defaultCityId={selectedCityId}
      />

      {/* REORDER SEQUENCE DIALOG */}
      <ReorderGroupsDialog
        open={reorderDialogOpen}
        onClose={() => setReorderDialogOpen(false)}
        cityId={selectedCityId}
        currentGroups={allGroupsForCity}
      />

      {/* DELETE CONFIRMATION DIALOG */}
      {deletingItem && (
        <Dialog open={!!deletingItem} onClose={() => setDeletingItem(null)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <WarningAmberIcon color="warning" />
            <Typography variant="h6" fontWeight="bold">Confirm Delete</Typography>
          </DialogTitle>
          <DialogContent>
            Are you sure you want to delete group <strong>{deletingItem.title}</strong>? This action cannot be undone.
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setDeletingItem(null)} variant="outlined">Cancel</Button>
            <Button
              onClick={handleConfirmDelete}
              variant="contained"
              color="error"
              disabled={deleteGroup.isPending}
            >
              {deleteGroup.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </InnerDashboardLayout>
  );
}

export default function GroupsPage() {
  return (
    <Suspense fallback={<div>Loading Property Groups...</div>}>
      <GroupsPageContent />
    </Suspense>
  );
}
