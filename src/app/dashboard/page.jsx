// app/company/dashboard/page.jsx
"use client";
import React from "react";
import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import { Tooltip } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useAuthStore } from "@/stores/useAuthStore";
import { useQueryClient } from "@tanstack/react-query";

import CitiesCard from "./(dashboard)/CitiesCard";
import LocalitiesCard from "./(dashboard)/LocalitiesCard";
import ProjectsCard from "./(dashboard)/ProjectsCard";
import PropertiesCard from "./(dashboard)/PropertiesCard";
import KeymansCard from "./(dashboard)/KeymansCard";

export default function CompanyDashboardPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const handleRefreshAll = () => {
    // Invalidate all active queries to force reload of all cards concurrently
    queryClient.invalidateQueries({ queryKey: ['dashboard-count-cities'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard-count-localities'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard-count-projects'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard-count-properties'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard-count-keymans'] });
  };

  return (
    <InnerDashboardLayout>
      {/* Header with refresh */}
      <div className="flex justify-between items-center mb-5 mt-2 gap-6">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-foreground">Dashboard</h2>
          <p className="text-gray-500 text-sm mt-1">
            Hi, {user?.name || "User"}, Welcome back to your Estind administration panel.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Tooltip title="Refresh all dashboard data" arrow>
            <button
              onClick={handleRefreshAll}
              className="flex items-center justify-center w-10 h-10 border border-border hover:bg-card2 bg-card rounded-xl transition duration-200"
            >
              <RefreshIcon className="text-foreground" fontSize="small" />
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Top counts row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
        <CitiesCard />
        <LocalitiesCard />
        <ProjectsCard />
        <PropertiesCard />
        <KeymansCard />
      </div>

    </InnerDashboardLayout>
  );
}
