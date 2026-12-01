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
  Collapse,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ButtonBase
} from "@mui/material";
import Link from "next/link";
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
  ExpandLess,
  ExpandMore,
  FiberManualRecord as DotIcon,
  KeyboardDoubleArrowRight as ExpandIcon,
  KeyboardDoubleArrowLeft as CollapseIcon,
  LocationCity as LocationCityIcon,
  MiscellaneousServices as ServicesIcon,
  Category as CategoryIcon,
  AccountTree as SubcategoryIcon,
  Build as ServiceIcon,
  ShoppingBag as ShoppingBagIcon,
  Business as BusinessIcon,
  Settings as SettingsIcon,
  AccountBalanceWallet as AccountBalanceWalletIcon,
  Gavel as GavelIcon,
} from "@mui/icons-material";

import LogoutButton from "@/components/auth/LogoutButton";

const collapsedWidth = 76;
const expandedWidth = 230;

export default function DesktopSidebar({ expanded, onToggle }) {
  const router = useRouter();
  const pathname = usePathname() || "";
  const { user } = useAuthStore();
  const { checkPermission } = usePermissions();

  // Submenu popover states (used only when collapsed)
  const [submenuAnchor, setSubmenuAnchor] = useState(null);
  const [submenuItems, setSubmenuItems] = useState([]);

  // Profile menu states
  const [profileAnchor, setProfileAnchor] = useState(null);

  // Inline menu open states (used when expanded)
  const [openInlineMenus, setOpenInlineMenus] = useState({});

  // Hover state for the entire sidebar
  const [isSidebarHovered, setIsSidebarHovered] = useState(false);

  const toggleInlineMenu = (label) => {
    setOpenInlineMenus((prev) => ({ ...prev, [label]: !prev[label] }));
  };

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
        label: "Service Bookings",
        icon: <ShoppingBagIcon />,
        path: "/dashboard/orders/services",
        permissions: "services.view",
      },
      {
        label: "Property Bookings",
        icon: <ShoppingBagIcon />,
        path: "/dashboard/orders/properties",
        permissions: "services.view",
      },
      {
        label: "Transactions",
        icon: <AccountBalanceWalletIcon />,
        path: "/dashboard/transactions",
        permissions: "services.view",
      },
      {
        label: "Enquiries",
        icon: <DescriptionIcon />,
        path: "/dashboard/enquiries",
      },
      {
        label: "Legal Enquiries",
        icon: <GavelIcon />,
        path: "/dashboard/legal-enquiries",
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
        path: "/dashboard/blogs",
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
      {
        label: "Settings",
        icon: <SettingsIcon />,
        path: "/dashboard/settings",
        permissions: "policies.view",
      },
    ];
  }, [user]);

  const handleItemClick = (e, item) => {
    if (item.expandable) {
      if (expanded) {
        toggleInlineMenu(item.label);
      } else {
        setSubmenuItems(item.children || []);
        setSubmenuAnchor(e.currentTarget);
      }
    } else {
      router.push(item.path);
    }
  };

  return (
    <Box
      onMouseEnter={() => setIsSidebarHovered(true)}
      onMouseLeave={() => setIsSidebarHovered(false)}
      sx={{
        width: expanded ? expandedWidth : collapsedWidth,
        height: "100vh",
        position: "fixed",
        left: 0,
        top: 0,
        backgroundColor: "background.paper",
        borderRight: "1px solid rgba(0,0,0,0.08)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        transition: "width 0.55s cubic-bezier(0.4, 0, 0.2, 1)",
        zIndex: 1200,
        overflow: "hidden"
      }}
    >
      {/* HEADER LOGO & TOGGLE BUTTON (Unconditionally rendered for stable animation) */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          position: "relative",
          width: "100%",
          height: "64px",
          borderBottom: "1px solid rgba(0,0,0,0.04)",
          px: 2,
          flexShrink: 0
        }}
      >
        {/* Logo (Moves between center and left, hides only when hovered in collapsed mode) */}
        <Box
          sx={{
            position: "absolute",
            left: expanded ? "16px" : "50%",
            top: "50%",
            transform: expanded ? "translateY(-50%)" : "translate(-50%, -50%)",
            transition: "left 0.55s cubic-bezier(0.4, 0, 0.2, 1), transform 0.55s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s, visibility 0.2s",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: (!expanded && isSidebarHovered) ? 0 : 1,
            visibility: (!expanded && isSidebarHovered) ? "hidden" : "visible"
          }}
        >
          <Avatar src="/logo.png" sx={{ width: 42, height: 42 }} />
        </Box>

        {/* Title text "Estind" (Fades in/out) */}
        <Box
          sx={{
            position: "absolute",
            left: "68px",
            top: "50%",
            transform: "translateY(-50%)",
            opacity: expanded ? 1 : 0,
            visibility: expanded ? "visible" : "hidden",
            transition: "opacity 0.2s ease, visibility 0.2s ease",
            fontWeight: 700,
            fontSize: "17px",
            letterSpacing: "-0.5px",
            whiteSpace: "nowrap"
          }}
        >
          Estind
        </Box>

        {/* Action Button (Toggles between Expand/Collapse and appears on right or center) */}
        <Box
          sx={{
            position: "absolute",
            left: expanded ? "auto" : "50%",
            right: expanded ? "16px" : "auto",
            top: "50%",
            transform: expanded ? "translateY(-50%)" : "translate(-50%, -50%)",
            transition: "left 0.55s cubic-bezier(0.4, 0, 0.2, 1), right 0.55s cubic-bezier(0.4, 0, 0.2, 1), transform 0.55s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s, visibility 0.2s",
            opacity: expanded ? 1 : (isSidebarHovered ? 1 : 0),
            visibility: (expanded || isSidebarHovered) ? "visible" : "hidden"
          }}
        >
          <Tooltip title={expanded ? "Collapse Sidebar" : "Expand Sidebar"} placement="right">
            <IconButton
              onClick={onToggle}
              size="small"
              sx={{
                color: "text.secondary",
                backgroundColor: (!expanded && isSidebarHovered) ? "action.hover" : "transparent",
                p: 0.8
              }}
            >
              {expanded ? <CollapseIcon fontSize="small" /> : <ExpandIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* MENU ITEMS */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1,
          flex: 1,
          justifyContent: "flex-start",
          mt: 1,
          px: 1,
          width: "100%",
          overflowY: "auto",
          overflowX: "hidden"
        }}
      >
        {sections.map((item) => {
          if (item.permissions && !checkPermission(item.permissions)) return null;

          const isChildActive = item.expandable && item.children?.some(c => isActivePath(c.path));
          const isSelected = isActivePath(item.path) || isChildActive;

          return (
            <Box key={item.label} sx={{ width: "100%" }}>
              <Tooltip title={expanded ? "" : item.label} placement="right">
                <ButtonBase
                  onClick={(e) => handleItemClick(e, item)}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    cursor: "pointer",
                    width: "100%",
                    height: expanded ? 42 : (item.label.includes(" ") ? 57 : 48),
                    borderRadius: 1.5,
                    position: "relative",
                    color: isSelected ? "primary.main" : "text.secondary",
                    backgroundColor: isSelected ? "action.selected" : "transparent",
                    transition: "color 0.2s, background-color 0.2s, height 0.55s cubic-bezier(0.4, 0, 0.2, 1)",
                    "&:hover": {
                      backgroundColor: "action.hover",
                    },
                    overflow: "hidden"
                  }}
                >
                  {/* Icon Wrapper (Transitions from Center-Top to Left-Center) */}
                  <Box
                    sx={{
                      position: "absolute",
                      left: expanded ? "20px" : "50%",
                      top: expanded ? "50%" : "6px",
                      transform: expanded ? "translateY(-50%)" : "translateX(-50%)",
                      transition: "left 0.55s cubic-bezier(0.4, 0, 0.2, 1), top 0.55s cubic-bezier(0.4, 0, 0.2, 1), transform 0.55s cubic-bezier(0.4, 0, 0.2, 1)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center"
                    }}
                  >
                    {React.cloneElement(item.icon, { fontSize: "medium" })}
                  </Box>

                  {/* Right Label (Visible in Expanded Mode) */}
                  <Box
                    sx={{
                      position: "absolute",
                      left: "56px",
                      right: "16px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      opacity: expanded ? 1 : 0,
                      visibility: expanded ? "visible" : "hidden",
                      transition: "opacity 0.2s ease, visibility 0.2s ease",
                      whiteSpace: "nowrap",
                      fontSize: "14px",
                      fontWeight: isSelected ? 600 : 400,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between"
                    }}
                  >
                    <span>{item.label}</span>
                    {item.expandable && (
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        {openInlineMenus[item.label] || isChildActive ? (
                          <ExpandLess fontSize="small" />
                        ) : (
                          <ExpandMore fontSize="small" />
                        )}
                      </Box>
                    )}
                  </Box>

                  {/* Bottom Label (Visible in Collapsed Mode - Fades in with delay after collapse finishes) */}
                  <Box
                    component="span"
                    sx={{
                      position: "absolute",
                      bottom: "4px",
                      left: 0,
                      right: 0,
                      textAlign: "center",
                      fontSize: "9px",
                      fontWeight: isSelected ? 600 : 400,
                      opacity: expanded ? 0 : 1,
                      visibility: expanded ? "hidden" : "visible",
                      transform: expanded ? "translateY(5px)" : "translateY(0)",
                      transition: expanded
                        ? "opacity 0.1s ease, transform 0.1s ease, visibility 0.1s ease"
                        : "opacity 0.25s ease 0.35s, transform 0.25s ease 0.35s, visibility 0.25s ease 0.35s",
                      whiteSpace: "normal",
                      lineHeight: 1.05,
                      px: 0.5
                    }}
                  >
                    {item.label.includes(" ") ? (
                      item.label.split(" ").map((word, idx) => (
                        <span key={idx} style={{ display: "block" }}>{word}</span>
                      ))
                    ) : (
                      item.label
                    )}
                  </Box>
                </ButtonBase>
              </Tooltip>

              {/* INLINE COLLAPSE (Only rendered in Expanded Mode) */}
              {expanded && item.expandable && (
                <Collapse in={!!openInlineMenus[item.label] || isChildActive} timeout="auto" unmountOnExit sx={{ width: "100%" }}>
                  <List component="div" disablePadding sx={{ pl: 3, mt: 0.5 }}>
                    {item.children.map((child) => {
                      if (child.permissions && !checkPermission(child.permissions)) return null;
                      const childSelected = isActivePath(child.path);

                      return (
                        <ListItem key={child.label} disablePadding>
                          <ListItemButton
                            component={Link}
                            href={child.path}
                            selected={childSelected}
                            sx={{
                              borderRadius: 1.2,
                              my: 0.3,
                              py: 0.8,
                              gap: 1.5,
                              "&.Mui-selected": {
                                backgroundColor: "action.selected",
                                color: "primary.main",
                              },
                            }}
                          >
                            <ListItemIcon sx={{ color: "inherit", minWidth: 20 }}>
                              {React.cloneElement(child.icon || <DotIcon />, { fontSize: "small" })}
                            </ListItemIcon>
                            <ListItemText
                              primary={child.label}
                              primaryTypographyProps={{
                                fontSize: "13px",
                                fontWeight: childSelected ? 600 : 400
                              }}
                            />
                          </ListItemButton>
                        </ListItem>
                      );
                    })}
                  </List>
                </Collapse>
              )}
            </Box>
          );
        })}
      </Box>

      {/* PROFILE SECTION */}
      <Box
        sx={{
          borderTop: "1px solid rgba(0,0,0,0.04)",
          py: 2,
          px: expanded ? 2 : 1,
          display: "flex",
          alignItems: "center",
          justifyContent: expanded ? "space-between" : "center",
          width: "100%",
          flexShrink: 0
        }}
      >
        <Tooltip title={expanded ? "" : "Profile"} placement="right">
          <Box
            onClick={(e) => setProfileAnchor(e.currentTarget)}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              cursor: "pointer",
              width: "100%",
              justifyContent: expanded ? "flex-start" : "center",
              px: expanded ? 1.5 : 0,
              py: 0.5,
              borderRadius: 1.5,
              "&:hover": { backgroundColor: "action.hover" }
            }}
          >
            <Avatar src={user?.avatar || "/profile.jpg"} sx={{ width: 36, height: 36 }} />
            {expanded && (
              <Box sx={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
                <span style={{ fontSize: "13px", fontWeight: 600, whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden" }}>
                  {user?.name || "User"}
                </span>
                <span style={{ fontSize: "11px", color: "text.secondary", textTransform: "capitalize" }}>
                  {user?.role}
                </span>
              </Box>
            )}
          </Box>
        </Tooltip>
      </Box>

      {/* PROFILE POPUP MENU */}
      <Menu
        anchorEl={profileAnchor}
        open={Boolean(profileAnchor)}
        onClose={() => setProfileAnchor(null)}
        anchorOrigin={{ vertical: "top", horizontal: expanded ? "left" : "right" }}
        transformOrigin={{ vertical: "bottom", horizontal: "left" }}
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

      {/* COLLAPSED POPUP SUBMENU */}
      {!expanded && (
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
      )}
    </Box>
  );
}
