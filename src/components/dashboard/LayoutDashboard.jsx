// app/dashboard/LayoutDashboard.jsx  

import React, { useState } from "react"
import Sidebar from "../../components/dashboard/Sidebar"
import Navbar from "../../components/dashboard/Navbar"
import NotificationDialog from "../shared/notifications/NotificationDialog"
import DesktopSidebar from "./sidebar/DesktopSidebar"
import MobileBottomNav from "./MobileBottomNav"

function LayoutDashboard({ children }) {
    const [mobileOpen, setMobileOpen] = useState(false)
    const [notifOpen, setNotifOpen] = useState(false)
    const [desktopExpanded, setDesktopExpanded] = useState(false)

    const handleDrawerToggle = () => {
        setMobileOpen((prev) => !prev)
    }

    return (
        <div className="flex h-screen overflow-x-hidden">
            {/* Temporary (mobile) sidebar */}
            <Sidebar
                variant="temporary"
                open={mobileOpen}
                onClose={handleDrawerToggle}
            />

            {/* Desktop Expandable Sidebar */}
            <div className="max-[900px]:hidden">
                <DesktopSidebar
                    expanded={desktopExpanded}
                    onToggle={() => setDesktopExpanded((prev) => !prev)}
                />
            </div>

            {/* Main content area with dynamic left margin matching desktop sidebar width */}
            <div
                className="flex-1 flex flex-col min-w-0"
                style={{
                    marginLeft: desktopExpanded ? "230px" : "76px",
                    transition: "margin-left 0.55s cubic-bezier(0.4, 0, 0.2, 1)"
                }}
            >
                {/* Mobile Navbar */}
                <Navbar onDrawerToggle={handleDrawerToggle} onOpenTasks={() => setNotifOpen(true)} desktopExpanded={desktopExpanded} />

                {/* Page content */}
                <main className="flex-1 pt-[42px] sm:pt-[29px] lg:pt-[32px] pb-[84px] min-[900px]:pb-0 overflow-y-auto overflow-x-hidden bg-background min-w-0">
                    {children}
                </main>
            </div>

            <NotificationDialog
                open={notifOpen}
                defaultTab="tasks"
                onClose={() => setNotifOpen(false)}
            />

            {/* Mobile Bottom Navigation */}
            <MobileBottomNav onOpenSidebar={handleDrawerToggle} />
        </div>
    )
}

export default LayoutDashboard