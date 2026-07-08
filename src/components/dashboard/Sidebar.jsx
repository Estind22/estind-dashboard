"use client";

import React, { useMemo } from "react";
import { Drawer, Box } from "@mui/material";
import { usePathname, useRouter } from "next/navigation";
import { useThemeStore } from "@/stores/useThemeStore";
import { useAuthStore } from "@/stores/useAuthStore";

import SidebarHeader from "./sidebar/SidebarHeader";
import SidebarMenu from "./sidebar/SidebarMenu";
import SidebarFooter from "./sidebar/SidebarFooter";

// icons
import {
  Dashboard as DashboardIcon,
  Description as DescriptionIcon,
  People as PeopleIcon,
  AdminPanelSettings as AdminPanelSettingsIcon,
  Person as PersonIcon,
  SupervisedUserCircle as SupervisedUserCircleIcon,
  Folder as FolderIcon,
  LocationCity as LocationCityIcon,
  MiscellaneousServices as ServicesIcon,
  Category as CategoryIcon,
  AccountTree as SubcategoryIcon,
  Build as ServiceIcon,
  ShoppingBag as ShoppingBagIcon,
  Business as BusinessIcon,
} from "@mui/icons-material";

const drawerWidth = 260;

export default function Sidebar({
  variant = "permanent",
  open = true,
  onClose,
  onMouseEnter,
  onMouseLeave,
}) {
  const mode = useThemeStore((s) => s.mode);
  const setMode = useThemeStore((s) => s.setMode);

  const router = useRouter();
  const pathname = usePathname() || "/";
  const { user } = useAuthStore();

  const sections = useMemo(() => {
    if (!user) return [];

    return [
      {
        label: "Home",
        icon: <DashboardIcon />,
        path: "/dashboard",
      },
      {
        label: "Orders",
        icon: <ShoppingBagIcon />,
        expandable: true,
        children: [
          {
            label: "Service Bookings",
            path: "/dashboard/orders/services",
            icon: <ShoppingBagIcon fontSize="small" />,
            permissions: "services.view",
          },
          {
            label: "Property Token Bookings",
            path: "/dashboard/orders/properties",
            icon: <FolderIcon fontSize="small" />,
            permissions: "services.view",
          },
          {
            label: "Rental Agreements",
            path: "/dashboard/orders/rent",
            icon: <DescriptionIcon fontSize="small" />,
            permissions: "services.view",
          }
        ],
        permissions: "services.view",
      },
      {
        label: "Enquiries",
        icon: <DescriptionIcon />,
        path: "/dashboard/enquiries",
      },
      {
        label: "Cities",
        icon: <LocationCityIcon />,
        path: "/dashboard/cities",
        permissions: "cities.view",
      },
      {
        label: "Localities",
        icon: <SubcategoryIcon />,
        path: "/dashboard/localities",
        permissions: "cities.view",
      },
      {
        label: "Projects",
        icon: <CategoryIcon />,
        path: "/dashboard/projects",
        permissions: "cities.view",
      },
      {
        label: "Properties",
        icon: <LocationCityIcon />,
        path: "/dashboard/properties",
        permissions: "cities.view",
      },
      {
        label: "Home Layout",
        icon: <FolderIcon />,
        path: "/dashboard/groups",
        permissions: "cities.view",
      },
      {
        label: "Services",
        icon: <ServicesIcon />,
        expandable: true,
        children: [
          {
            label: "Categories",
            path: "/dashboard/services/categories",
            icon: <CategoryIcon fontSize="small" />,
            permissions: "services.view",
          },
          {
            label: "Subcategories",
            path: "/dashboard/services/subcategories",
            icon: <SubcategoryIcon fontSize="small" />,
            permissions: "services.view",
          },
          {
            label: "Services",
            path: "/dashboard/services",
            icon: <ServiceIcon fontSize="small" />,
            permissions: "services.view",
          },
        ],
        permissions: "services.view",
      },
      {
        label: "Customers",
        icon: <PeopleIcon />,
        path: "/dashboard/customers",
        permissions: "users.view",
      },
      {
        label: "Staff",
        icon: <PeopleIcon />,
        expandable: true,
        children: [
          {
            label: "Admins",
            path: "/dashboard/staff/admins",
            icon: <AdminPanelSettingsIcon fontSize="small" />,
            permissions: "staff.admins.view",
          },
          {
            label: "Employees",
            path: "/dashboard/staff/employees",
            icon: <SupervisedUserCircleIcon fontSize="small" />,
            permissions: "staff.employees.view",
          }
        ],
        permissions: "staff.view",
      },
      {
        label: "Keymans",
        icon: <PersonIcon />,
        path: "/dashboard/keymans",
        permissions: "staff.keymans.view",
      },
      /*
      {
        label: "Assets",
        icon: <FolderIcon />,
        path: "/dashboard/assets",
        permissions: "assets.view",
      },
      */
      {
        label: "Blogs",
        icon: <DescriptionIcon />,
        expandable: true,
        children: [
          {
            label: "All Blogs",
            path: "/dashboard/blogs",
            icon: <DescriptionIcon fontSize="small" />,
            permissions: "blogs.view",
          },
          {
            label: "Categories",
            path: "/dashboard/blogs/categories",
            icon: <DescriptionIcon fontSize="small" />,
            permissions: "categories.view",
          }
        ],
        permissions: "blogs.view",
      },
      {
        label: "Policies",
        icon: <DescriptionIcon />,
        path: "/dashboard/policies",
        permissions: "policies.view",
      },
      {
        label: "Company Details",
        icon: <BusinessIcon />,
        path: "/dashboard/company-details",
        permissions: "policies.view",
      },
    ];
  }, [user]);

  return (
    <Drawer
      variant={variant}
      open={open}
      onClose={onClose}
      className=""
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          borderRight: "1px solid rgba(0,0,0,0.08)",
          px: 1.5,

          // important: overflow hidden on paper
          overflow: "hidden",
          zIndex: 1200,
        },
      }}
      slotProps={{
        paper: {
          className: "",
          onMouseEnter: onMouseEnter,
          onMouseLeave: onMouseLeave,
        },
      }}
    >
      <Box
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <SidebarHeader user={user} />

        <SidebarMenu
          sections={sections}
          pathname={pathname}
          variant={variant}
          onClose={onClose}
        />

        <SidebarFooter
          user={user}
          mode={mode}
          setMode={setMode}
          router={router}
          variant={variant}
          onClose={onClose}
        />
      </Box>
    </Drawer>
  );
}
