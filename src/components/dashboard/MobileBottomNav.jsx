"use client";

import React, { useMemo } from "react";
import { Box, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/stores/useAuthStore";
import { usePermissions } from "@/hooks/usePermissions";
import { MODULES, PERMISSIONS, ROLES } from "@/lib/constants";

// Outlined (inactive) icons
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import PersonAddAltOutlinedIcon from "@mui/icons-material/PersonAddAltOutlined";
import ChecklistOutlinedIcon from "@mui/icons-material/ChecklistOutlined";
import MeetingRoomOutlinedIcon from "@mui/icons-material/MeetingRoomOutlined";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import MenuIcon from "@mui/icons-material/Menu";

// Filled (active) icons
import HomeIcon from "@mui/icons-material/Home";
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";
import ChecklistRtlIcon from "@mui/icons-material/ChecklistRtl";
import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";
import EventIcon from "@mui/icons-material/Event";

export default function MobileBottomNav({ onOpenSidebar }) {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const { user } = useAuthStore();
  const { isModuleEnabled, checkPermission } = usePermissions();

  const normalizePath = (url = "") => url.split("?")[0];

  const isActivePath = (path) => {
    if (!path) return false;
    const current = normalizePath(pathname);
    const target = normalizePath(path);
    if (target === "/dashboard") return current === "/dashboard";
    return current === target || current.startsWith(target + "/");
  };

  // Don't show bottom nav for admin users (they have a different UI)
  if (!user || user.role === ROLES.ADMIN) return null;

  const navItems = useMemo(() => {
    const items = [
      {
        key: "home",
        label: "Home",
        path: "/dashboard",
        outlinedIcon: <HomeOutlinedIcon fontSize="small" />,
        filledIcon: <HomeIcon fontSize="small" />,
        module: null,
        permission: null,
      },
      {
        key: "leads",
        label: "Leads",
        path: "/dashboard/leads?page=1&limit=10&sort=updated_desc",
        outlinedIcon: <PersonAddAltOutlinedIcon fontSize="small" />,
        filledIcon: <PersonAddAltIcon fontSize="small" />,
        module: MODULES.LEADS,
        permission: PERMISSIONS.LEADS_VIEW,
      },
      {
        key: "tasks",
        label: "Tasks",
        path: "/dashboard/tasks",
        outlinedIcon: <ChecklistOutlinedIcon fontSize="small" />,
        filledIcon: <ChecklistRtlIcon fontSize="small" />,
        module: MODULES.TASK,
        permission: PERMISSIONS.TASKS_VIEW,
      },
      {
        key: "meetings",
        label: "Meetings",
        path: "/dashboard/meetings",
        outlinedIcon: <MeetingRoomOutlinedIcon fontSize="small" />,
        filledIcon: <MeetingRoomIcon fontSize="small" />,
        module: MODULES.MEETING,
        permission: PERMISSIONS.MEETINGS_VIEW,
      },
      {
        key: "visits",
        label: "Visits",
        path: "/dashboard/visits",
        outlinedIcon: <EventOutlinedIcon fontSize="small" />,
        filledIcon: <EventIcon fontSize="small" />,
        module: MODULES.VISITS,
        permission: PERMISSIONS.VISITS_VIEW,
      },
    ];

    // Filter based on module enabled + user permissions
    return items.filter((item) => {
      if (!item.module) return true;
      if (!isModuleEnabled(item.module)) return false;
      if (item.permission && !checkPermission(item.permission)) return false;
      return true;
    });
  }, [user, isModuleEnabled, checkPermission]);

  // Always add "More" at the end
  const allItems = useMemo(() => {
    return [
      ...navItems,
      {
        key: "more",
        label: "More",
        path: null,
        outlinedIcon: <MenuIcon fontSize="small" />,
        filledIcon: <MenuIcon fontSize="small" />,
        module: null,
        permission: null,
      },
    ];
  }, [navItems]);

  const activeIndex = useMemo(() => {
    return allItems.findIndex((item) => item.path && isActivePath(item.path));
  }, [allItems, pathname]);

  const handleItemClick = (item) => {
    if (item.key === "more") {
      onOpenSidebar?.();
    }
  };

  return (
    <Box
      component="nav"
      sx={{
        display: { xs: "flex", md: "none" },
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1200,
        backgroundColor: "background.paper",
        borderTop: "1px solid",
        borderColor: "divider",
        px: 0,
        pt: 1,
        pb: "calc(12px + env(safe-area-inset-bottom, 0px))",
        alignItems: "center",
        justifyContent: "space-around",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        boxShadow: (theme) =>
          theme.palette.mode === "dark"
            ? "0px -4px 20px rgba(0, 0, 0, 0.4)"
            : "0px -4px 20px rgba(0, 0, 0, 0.05)",
      }}
    >
      {/* Smooth sliding active indicator capsule */}
      {activeIndex !== -1 && (
        <Box
          sx={{
            position: "absolute",
            left: 0,
            top: 12,
            width: `calc(100% / ${allItems.length})`,
            height: 32,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
            transition: "transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
            transform: `translateX(${activeIndex * 100}%)`,
            zIndex: 0,
          }}
        >
          <Box
            sx={{
              width: 56,
              height: 32,
              borderRadius: "16px",
              backgroundColor: (theme) => alpha(theme.palette.primary.main, 0.12),
            }}
          />
        </Box>
      )}

      {allItems.map((item) => {
        const active = item.path ? isActivePath(item.path) : false;

        return (
          <Box
            key={item.key}
            component={item.path ? Link : "div"}
            href={item.path || undefined}
            onClick={(e) => {
              if (!item.path) {
                e.preventDefault();
                handleItemClick(item);
              }
            }}
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              flex: 1,
              minWidth: 0,
              cursor: "pointer",
              textDecoration: "none",
              color: "inherit",
              py: 0.5,
              zIndex: 1,
              userSelect: "none",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            <Box
              sx={{
                borderRadius: "16px",
                width: 56,
                height: 32,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: active ? "primary.main" : "text.secondary",
                "&:active": {
                  transform: "scale(0.92)",
                },
                transition: "all 0.2s ease-in-out",
              }}
            >
              {active ? item.filledIcon : item.outlinedIcon}
            </Box>

            <Typography
              variant="caption"
              sx={{
                fontSize: "0.72rem",
                fontWeight: active ? 600 : 500,
                color: active ? "primary.main" : "text.secondary",
                lineHeight: 1.2,
                mt: 0.5,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: 64,
                textAlign: "center",
                transition: "color 0.2s ease",
              }}
            >
              {item.label}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}
