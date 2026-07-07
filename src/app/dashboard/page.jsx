// app/company/dashboard/page.jsx
"use client";
import React from "react";
import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import { Tooltip } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useAuthStore } from "@/stores/useAuthStore";

export default function CompanyDashboardPage() {
  const { user } = useAuthStore();

  return (
    <InnerDashboardLayout>
      {/* Header with refresh */}
      <div className="flex justify-between items-center mb-5 mt-2 gap-6">
        <div>
          <h2 className="text-3xl font-bold max-[450px]:text-2xl">Dashboard</h2>
          <p className="text-gray-600 text-base mt-1 max-[450px]:text-xs">
            Hi, {user?.name}, Welcome to Estind panel.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Tooltip title="Refresh all dashboard data">
            <button
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200"
            >
              <RefreshIcon className="text-white" fontSize="small" />
            </button>
          </Tooltip>
        </div>
      </div>
    </InnerDashboardLayout>
  );
}
