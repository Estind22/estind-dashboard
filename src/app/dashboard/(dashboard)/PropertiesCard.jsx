"use client";

import React from "react";
import { useDashboard } from "@/hooks/useDashboard";
import ApartmentIcon from "@mui/icons-material/Apartment";

export default function PropertiesCard() {
  const { propertiesCountQuery } = useDashboard();
  const { data: count, isLoading } = propertiesCountQuery();

  return (
    <div className="bg-card rounded-md border border-border p-5 flex items-center justify-between hover:border-indigo-500/50 transition-all duration-300 relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl group-hover:bg-indigo-500/10 transition-colors pointer-events-none" />
      <div>
        <span className="text-[10px] font-bold text-muted uppercase tracking-widest block">Properties listed</span>
        <span className="text-3xl font-black mt-1 block">
          {isLoading ? <span className="text-sm font-normal text-muted animate-pulse">Loading...</span> : count ?? 0}
        </span>
      </div>
      <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/15 shrink-0">
        <ApartmentIcon className="w-6 h-6 text-indigo-600" />
      </div>
    </div>
  );
}
