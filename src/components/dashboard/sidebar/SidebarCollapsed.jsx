"use client";

import React, { useMemo, useState } from "react";
import {
  Box,
  Tooltip,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
} from "@mui/material";

import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/useAuthStore";
import { usePermissions } from "@/hooks/usePermissions";
import {
  Dashboard as DashboardIcon,
  Description as DescriptionIcon,
  People as PeopleIcon,
  AdminPanelSettings as AdminPanelSettingsIcon,
  Person as PersonIcon,
  SupervisedUserCircle as SupervisedUserCircleIcon,
  Folder as FolderIcon,
  Menu as MenuIcon,
  ShoppingBag as ShoppingBagIcon,
  LocationCity as LocationCityIcon,
  AccountTree as SubcategoryIcon,
  Category as CategoryIcon,
  MiscellaneousServices as ServicesIcon,
  Build as ServiceIcon,
  Business as BusinessIcon
} from "@mui/icons-material";

import LogoutButton from "@/components/auth/LogoutButton";

const railWidth = 72;

export default function SidebarCollapsed({ onOpenFull }) {
  const router = useRouter();
  const pathname = usePathname() || "";

  const { user } = useAuthStore();
  const { checkPermission } = usePermissions();

  const [submenuAnchor, setSubmenuAnchor] = useState(null);
  const [submenuItems, setSubmenuItems] = useState([]);

  const [profileAnchor, setProfileAnchor] = useState(null);
  const [isLogoHovered, setIsLogoHovered] = useState(false);

  if (!user) return null;

  const normalizePath = (url = "") => url.split("?")[0];

  const isActivePath = (path) => {
    if (!path) return false;

    const current = normalizePath(pathname);
    const target = normalizePath(path);

    if (target === "/dashboard") return current === "/dashboard";

    return current === target || current.startsWith(target + "/");
  };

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

  const handleItemClick = (e, item) => {
    if (item.expandable) {
      setSubmenuItems(item.children || []);
      setSubmenuAnchor(e.currentTarget);
    } else {
      router.push(item.path);
    }
  };

  return (
    <Box
      sx={{
        width: railWidth,
        height: "100vh",
        position: "fixed",
        left: 0,
        top: 0,
        backgroundColor: "background.paper",
        borderRight: "1px solid rgba(0,0,0,0.08)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "center",
        py: 2,
        zIndex: 1200,
      }}
    >
      {/* HEADER LOGO / EXPAND BUTTON */}
      <Box 
        sx={{ 
          cursor: "pointer", 
          width: 40, 
          height: 40, 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "center",
          borderRadius: "50%",
          backgroundColor: isLogoHovered ? "action.hover" : "transparent",
          transition: "all 0.2s ease"
        }} 
        onClick={onOpenFull}
        onMouseEnter={() => setIsLogoHovered(true)}
        onMouseLeave={() => setIsLogoHovered(false)}
      >
        {isLogoHovered ? (
          <MenuIcon sx={{ fontSize: 24, color: "primary.main" }} />
        ) : (
          <Avatar src="/logo.png" sx={{ width: 40, height: 40 }} />
        )}
      </Box>

      {/* MENU ITEMS */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2.5,
          flex: 1,
          justifyContent: "flex-start",
          mt: 3,
          width: "100%",
          alignItems: "center",
        }}
      >
        {sections.map((item) => {
          if (item.permissions && !checkPermission(item.permissions)) return null;

          const isSelected = isActivePath(item.path) || (item.expandable && item.children?.some(c => isActivePath(c.path)));

          return (
            <Tooltip key={item.label} title={item.label} placement="right">
              <Box
                onClick={(e) => handleItemClick(e, item)}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  width: "80%",
                  py: 0.8,
                  borderRadius: 1.5,
                  color: isSelected ? "primary.main" : "text.secondary",
                  backgroundColor: isSelected ? "action.selected" : "transparent",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    backgroundColor: "action.hover",
                  },
                }}
              >
                {React.cloneElement(item.icon, { fontSize: "medium" })}
                <span style={{ fontSize: "10px", marginTop: "2px", fontWeight: isSelected ? 600 : 400 }}>
                  {item.label}
                </span>
              </Box>
            </Tooltip>
          );
        })}
      </Box>

      {/* PROFILE */}
      <Box>
        <Tooltip title="Profile" placement="right">
          <IconButton onClick={(e) => setProfileAnchor(e.currentTarget)}>
            <Avatar src={user?.avatar || "/profile.jpg"} />
          </IconButton>
        </Tooltip>
      </Box>

      {/* PROFILE MENU */}
      <Menu
        anchorEl={profileAnchor}
        open={Boolean(profileAnchor)}
        onClose={() => setProfileAnchor(null)}
      >
        <MenuItem
          onClick={() => {
            router.push("/dashboard/myProfile");
            setProfileAnchor(null);
          }}
        >
          <ListItemIcon>
            <PersonIcon fontSize="small" />
          </ListItemIcon>
          My Profile
        </MenuItem>
        <MenuItem>
          <LogoutButton />
        </MenuItem>
      </Menu>

      {/* SUBMENU */}
      <Menu
        anchorEl={submenuAnchor}
        open={Boolean(submenuAnchor)}
        onClose={() => setSubmenuAnchor(null)}
        anchorOrigin={{ vertical: "center", horizontal: "right" }}
        transformOrigin={{ vertical: "center", horizontal: "left" }}
      >
        {submenuItems.map((child) => {
          if (child.permissions && !checkPermission(child.permissions)) return null;

          const active = isActivePath(child.path);

          return (
            <MenuItem
              key={child.label}
              selected={active}
              onClick={() => {
                router.push(child.path);
                setSubmenuAnchor(null);
              }}
              sx={{
                backgroundColor: active ? "action.selected" : "transparent",
                "&:hover": {
                  backgroundColor: active ? "action.selected" : "action.hover",
                },
              }}
            >
              <ListItemIcon
                sx={{
                  color: active ? "primary.main" : "inherit",
                }}
              >
                {child.icon}
              </ListItemIcon>
              <span style={{ fontWeight: active ? 600 : 400 }}>{child.label}</span>
            </MenuItem>
          );
        })}
      </Menu>
    </Box>
  );
}
