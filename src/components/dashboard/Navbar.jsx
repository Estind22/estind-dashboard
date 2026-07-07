'use client'

import {
    AppBar,
    Toolbar,
    IconButton,
    Box,
    Tooltip,
    Badge,
    Button,
    Avatar,
    Typography,
    Menu,
    MenuItem,
    Divider,
    ListItemIcon,
    ListItemText,
} from '@mui/material'
import Link from 'next/link'

import VisibilityIcon from "@mui/icons-material/Visibility";
import MenuIcon from '@mui/icons-material/Menu'
import ChecklistIcon from '@mui/icons-material/Checklist'
import Brightness4Icon from '@mui/icons-material/Brightness4'
import WbSunnyIcon from '@mui/icons-material/WbSunny'
import PersonIcon from '@mui/icons-material/Person';
import RefreshIcon from '@mui/icons-material/Refresh';

import { useThemeStore } from '@/stores/useThemeStore'
// import { useNotificationStore } from "@/stores/useNotificationStore"
import { useAuthStore } from '@/stores/useAuthStore'
import { USER_DESIGNATIONS } from '@/lib/constants'
import { useRouter } from 'next/navigation'
import { useState } from 'react';
import LogoutButton from '../auth/LogoutButton';

export default function Navbar({ onDrawerToggle, onOpenTasks, desktopExpanded }) {
    const router = useRouter();
    const { user } = useAuthStore()
    const mode = useThemeStore((s) => s.mode)
    const setMode = useThemeStore((s) => s.setMode)

    const { isHydrated } = useThemeStore();

    const logoSrc =
        isHydrated && mode === "dark" ? "/logo2DT.png" : "/logo2L.png";

    const [profileAnchorEl, setProfileAnchorEl] = useState(null);
    const isProfileMenuOpen = Boolean(profileAnchorEl);

    const handleProfileOpen = (event) => setProfileAnchorEl(event.currentTarget);
    const handleProfileClose = () => setProfileAnchorEl(null);

    // const notifications = useNotificationStore(s => s.notifications)

    return (
        <AppBar
            position="fixed"
            elevation={0}
            color="default"
            sx={{
                backgroundColor: 'background.paper',
                borderBottom: '1px solid rgba(0,0,0,0.08)',
                minHeight: {
                    xs: 48,
                    sm: 48,
                    md: 44,
                },
                zIndex: 100,
                left: {
                    xs: 0,
                    md: desktopExpanded ? "230px" : "76px"
                },
                width: {
                    xs: "100%",
                    md: `calc(100% - ${desktopExpanded ? "230px" : "76px"})`
                },
                transition: "left 0.55s cubic-bezier(0.4, 0, 0.2, 1), width 0.55s cubic-bezier(0.4, 0, 0.2, 1)"
            }}
        >
            <Toolbar
                className="flex justify-between"
                sx={{
                    minHeight: {
                        xs: 48,
                        sm: 48,
                        md: 44,
                    },
                    py: 0 // Remove vertical padding
                }}
            >
                {/* LEFT */}
                <div className="flex items-center gap-1 sm:gap-3 text-gray-500">
                    <h2 className="hidden min-[900px]:block text-lg font-semibold tracking-tighter capitalize">
                        Dashboard
                    </h2>

                    <Box className="flex items-center gap-2">
                        <IconButton
                            edge="start"
                            onClick={onDrawerToggle}
                            sx={{ display: { md: 'none' } }}
                        // size="small" // Use small size for mobile
                        >
                            <MenuIcon fontSize="small" />
                        </IconButton>

                        <Box sx={{ display: { md: 'none' } }}>
                            <img
                                src={logoSrc}
                                alt="Logo"
                                className="h-8 w-auto" // Reduced from h-11 to h-8
                            />
                        </Box>
                    </Box>
                </div>

                {/* RIGHT */}
                <Box className="flex items-center gap-0 sm:gap-1"> {/* Reduced gap */}

                    {/* Refresh Button */}
                    <Tooltip title="Refresh Page">
                        <IconButton onClick={() => window.location.reload()}>
                            <RefreshIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>

                    {/* My Profile Button */}
                    <Tooltip title="My Profile">
                        <IconButton onClick={handleProfileOpen} >
                            <PersonIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>

                    <Menu
                        anchorEl={profileAnchorEl}
                        open={isProfileMenuOpen}
                        onClose={handleProfileClose}
                        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                        transformOrigin={{ vertical: "top", horizontal: "right" }}
                        PaperProps={{
                            sx: {
                                mt: 0.5, // Reduced margin top
                                borderRadius: 2,
                                minWidth: 240,
                                overflow: "hidden",
                            },
                        }}
                    >
                        {/* TOP USER INFO */}
                        <Box px={2} py={1}> {/* Reduced padding */}
                            <Box display="flex" alignItems="center" gap={1.2}>
                                <Avatar
                                    src={user?.avatar || "/profile.jpg"}
                                    alt={user?.name || "User"}
                                    sx={{ width: 36, height: 36 }} // Smaller avatar
                                />

                                <Box>
                                    <Typography variant="body2" sx={{ fontWeight: 600, textTransform: "capitalize" }}>
                                        {user?.name || "User"}
                                    </Typography>

                                    <Typography variant="caption" color="text.secondary">
                                        {user?.role}
                                    </Typography>
                                </Box>
                            </Box>
                        </Box>

                        <Divider />

                        {/* VIEW PROFILE */}
                        <MenuItem
                            onClick={() => {
                                handleProfileClose();
                                router.push("/dashboard/myProfile");
                            }}
                            dense // Add dense prop for smaller menu items
                        >
                            <ListItemIcon>
                                <VisibilityIcon fontSize="small" />
                            </ListItemIcon>
                            <ListItemText primary="View Profile" />
                        </MenuItem>

                        <Divider />

                        {/* LOGOUT */}
                        <MenuItem dense>
                            <LogoutButton />
                        </MenuItem>
                    </Menu>

                    {/* THEME TOGGLE (BETA) */}
                    <Tooltip title={mode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
                        <IconButton
                            onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}
                        // size="small"
                        >
                            {mode === 'dark' ? <WbSunnyIcon fontSize="small" /> : <Brightness4Icon fontSize="small" />}
                        </IconButton>
                    </Tooltip>
                </Box>
            </Toolbar>
        </AppBar>
    )
}