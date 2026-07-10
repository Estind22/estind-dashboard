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

// Recharts components
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip as ChartTooltip,
  CartesianGrid,
} from "recharts";

const enquiriesData = [
  { day: "26 Jun", value: 14 },
  { day: "27 Jun", value: 22 },
  { day: "28 Jun", value: 18 },
  { day: "29 Jun", value: 29 },
  { day: "30 Jun", value: 35 },
  { day: "01 Jul", value: 28 },
  { day: "02 Jul", value: 42 },
  { day: "03 Jul", value: 40 },
  { day: "04 Jul", value: 50 },
  { day: "05 Jul", value: 38 },
  { day: "06 Jul", value: 45 },
  { day: "07 Jul", value: 62 },
  { day: "08 Jul", value: 58 },
  { day: "09 Jul", value: 70 },
  { day: "10 Jul", value: 78 }
];

const ordersData = [
  { day: "26 Jun", value: 3 },
  { day: "27 Jun", value: 5 },
  { day: "28 Jun", value: 2 },
  { day: "29 Jun", value: 8 },
  { day: "30 Jun", value: 12 },
  { day: "01 Jul", value: 6 },
  { day: "02 Jul", value: 10 },
  { day: "03 Jul", value: 9 },
  { day: "04 Jul", value: 15 },
  { day: "05 Jul", value: 7 },
  { day: "06 Jul", value: 11 },
  { day: "07 Jul", value: 18 },
  { day: "08 Jul", value: 13 },
  { day: "09 Jul", value: 22 },
  { day: "10 Jul", value: 25 }
];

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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <CitiesCard />
        <LocalitiesCard />
        <ProjectsCard />
        <PropertiesCard />
        <KeymansCard />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Enquiries Chart */}
        <div className="p-5 rounded-2xl bg-card border border-border">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-foreground">Enquiries Trend</h3>
            <p className="text-gray-400 text-xs mt-0.5">Daily submissions over the last 15 days</p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={enquiriesData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEnquiries" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
                <ChartTooltip
                  contentStyle={{ backgroundColor: "#18181b", borderColor: "#27272a", borderRadius: "12px", color: "#fff", fontSize: "12px" }}
                />
                <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorEnquiries)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Orders Chart */}
        <div className="p-5 rounded-2xl bg-card border border-border">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-foreground">Service Bookings Trend</h3>
            <p className="text-gray-400 text-xs mt-0.5">Completed orders over the last 15 days</p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ordersData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
                <ChartTooltip
                  contentStyle={{ backgroundColor: "#18181b", borderColor: "#27272a", borderRadius: "12px", color: "#fff", fontSize: "12px" }}
                />
                <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorOrders)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

    </InnerDashboardLayout>
  );
}
