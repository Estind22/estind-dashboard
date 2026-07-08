"use client";

import React from "react";
import { useDashboard } from "@/hooks/useDashboard";
import LocationCityIcon from "@mui/icons-material/LocationCity";

export default function CitiesCard() {
  const { citiesCountQuery } = useDashboard();
  const { data: count, isLoading } = citiesCountQuery();

  return (
    <div className="bg-card rounded-md border border-border p-5 flex items-center justify-between hover:border-blue-500/50 transition-all duration-300 relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-xl group-hover:bg-blue-500/10 transition-colors pointer-events-none" />
      <div>
        <span className="text-[10px] font-bold text-muted uppercase tracking-widest block">Active Cities</span>
        <span className="text-3xl font-black mt-1 block">
          {isLoading ? <span className="text-sm font-normal text-muted animate-pulse">Loading...</span> : count ?? 0}
        </span>
      </div>
      <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/15 shrink-0">
        <LocationCityIcon className="w-6 h-6 text-blue-600" />
      </div>
    </div>
  );
}
