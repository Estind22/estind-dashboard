"use client"

import { Dialog, Tabs, Tab, Box } from "@mui/material"
import { useEffect, useState } from "react"
import { useNotificationStore } from "@/stores/useNotificationStore"
import TaskNotificationList from "./TaskNotificationList"
import MeetingNotificationList from "./MeetingNotificationList"
import { getMeetingUrgency } from "@/lib/notifications/meetingUrgency"
import VisitNotificationList from "./VisitNotificationList"

export default function NotificationDialog({ open, defaultTab = "tasks", onClose }) {
    const notifications = useNotificationStore((s) => s.notifications)

    const taskNotifications = notifications.filter(n => n.sourceType === "task")
    const meetingNotifications = notifications.filter(n => n.sourceType === "meeting" && getMeetingUrgency(n?.dueAt)?.dueTime >= -1)
    const otherNotifications = notifications.filter(n => n.sourceType === "announcement")
    const visitNotifications = notifications.filter(
        n => n.sourceType === "visit"
    );

    const tabIndexMap = {
        tasks: 0,
        visits: 1,
        meetings: 2,
        others: 3,
    }

    const indexTabMap = {
        0: "tasks",
        1: "visits",
        2: "meetings",
        3: "others",
    }

    const [tabIndex, setTabIndex] = useState(tabIndexMap[defaultTab])

    useEffect(() => {
        if (open) {
            setTabIndex(tabIndexMap[defaultTab])
        }
    }, [open, defaultTab])

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <div className="bg-background">

                {/* Tabs Header */}
                <Tabs
                    value={tabIndex}
                    onChange={(_, val) => setTabIndex(val)}
                    variant="fullWidth"
                >
                    <Tab
                        label={
                            <TabLabel label="Tasks" count={taskNotifications.length} />
                        }
                    />

                    <Tab
                        label={
                            <TabLabel label="Visits" count={visitNotifications.length} />
                        }
                    />
                    <Tab
                        label={
                            <TabLabel label="Meetings" count={meetingNotifications.length} />
                        }
                    />
                    <Tab
                        label={
                            <TabLabel label="Others" count={otherNotifications.length} />
                        }
                    />
                </Tabs>

                {/* Content */}
                <Box className="h-[420px] overflow-y-auto p-4">
                    {indexTabMap[tabIndex] === "tasks" && (
                        <TaskNotificationList
                            notifications={taskNotifications}
                            onClose={onClose}
                        />
                    )}

                    {indexTabMap[tabIndex] === "visits" && (
                        <VisitNotificationList
                            notifications={visitNotifications}
                            onClose={onClose}
                        />
                    )}


                    {indexTabMap[tabIndex] === "meetings" && (
                        <MeetingNotificationList
                            notifications={meetingNotifications}
                            onClose={onClose}
                        />
                    )}

                    {indexTabMap[tabIndex] === "others" && (
                        <div className="h-full flex items-center justify-center text-sm text-gray-500">
                            No other notifications
                        </div>
                    )}
                </Box>

            </div>
        </Dialog>
    )
}

function TabLabel({ label, count }) {
    return (
        <div className="flex items-center gap-2">
            <span>{label}</span>
            {count > 0 && (
                <span className="text-xs text-card2 bg-foreground px-2 py-0.5 rounded-full">
                    {count}
                </span>
            )}
        </div>
    )
}

function EmptyState({ text }) {
    return (
        <div className="text-sm text-gray-500 text-center py-10">
            {text}
        </div>
    )
}
