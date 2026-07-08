"use client";

import React from "react";
import { useDashboard } from "@/hooks/useDashboard";
import CategoryIcon from "@mui/icons-material/Category";

export default function ProjectsCard() {
  const { projectsCountQuery } = useDashboard();
  const { data: count, isLoading } = projectsCountQuery();

  return (
    <div className="bg-card rounded-md border border-border p-5 flex items-center justify-between hover:border-amber-500/50 transition-all duration-300 relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-colors pointer-events-none" />
      <div>
        <span className="text-[10px] font-bold text-muted uppercase tracking-widest block">Townships & Projects</span>
        <span className="text-3xl font-black mt-1 block">
          {isLoading ? <span className="text-sm font-normal text-muted animate-pulse">Loading...</span> : count ?? 0}
        </span>
      </div>
      <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center border border-amber-500/15 shrink-0">
        <CategoryIcon className="w-6 h-6 text-amber-600" />
      </div>
    </div>
  );
}
