"use client";

import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { useNotificationStore } from "@/stores/useNotificationStore";
import { useRouter } from "next/navigation";

import { getTaskUrgency } from "@/lib/notifications/taskUrgency";
import { getMeetingUrgency } from "@/lib/notifications/meetingUrgency";
import { getVisitUrgency } from "@/lib/notifications/visitUrgency";

import TaskToast from "./TaskToast";
import MeetingToast from "./MeetingToast";
import VisitToast from "./VisitToast";

export default function NotificationToastEngine() {
    const notifications = useNotificationStore((s) => s.notifications);
    const router = useRouter();

    const notificationsRef = useRef(notifications);
    useEffect(() => {
        notificationsRef.current = notifications;
    }, [notifications]);

    // Keep track of which notifications have already been "toasted" to avoid duplicates
    const seenIdsRef = useRef(new Set());

    const showNotifications = (list) => {
        if (!list?.length) return;

        list.forEach((n) => {
            let urgency;

            if (n.sourceType === "task") {
                urgency = getTaskUrgency(n.dueAt);
            } else if (n.sourceType === "meeting") {
                urgency = getMeetingUrgency(n.dueAt);
            } else if (n.sourceType === "visit") {
                urgency = getVisitUrgency(n.dueAt);
            }

            if (!urgency) return;

            toast.custom(
                (t) => {
                    // ---------- TASK ----------
                    if (n.sourceType === "task") {
                        return (
                            <TaskToast
                                title={n.title}
                                message={n.message}
                                urgency={urgency}
                                dueAt={n.dueAt}
                                onView={() => {
                                    toast.dismiss(t.id);
                                    router.push(`/dashboard/leads/${n.relationId}`);
                                }}
                            />
                        );
                    }

                    // ---------- MEETING ----------
                    if (n.sourceType === "meeting") {
                        const showMeeting =
                            (urgency?.dueTime <= 15 && urgency?.dueTime >= 10) ||
                            (urgency?.dueTime <= 1 && urgency?.dueTime >= -1);

                        if (!showMeeting) return null;

                        return (
                            <MeetingToast
                                title={n.title}
                                message={n.message}
                                urgency={urgency}
                                dueAt={n.dueAt}
                                onView={() => {
                                    toast.dismiss(t.id);
                                    router.push(`/dashboard/leads/${n.relationId}`);
                                }}
                            />
                        );
                    }

                    // ---------- VISIT ----------
                    if (n.sourceType === "visit") {
                        return (
                            <VisitToast
                                title={n.title}
                                message={n.message}
                                urgency={urgency}
                                dueAt={n.dueAt}
                                onView={() => {
                                    toast.dismiss(t.id);
                                    router.push(`/dashboard/leads/${n.relationId}`);
                                }}
                            />
                        );
                    }

                    return null;
                },
                {
                    position:
                        n.sourceType === "task"
                            ? "bottom-right"
                            : n.sourceType === "meeting"
                                ? "bottom-right"
                                : "top-right",
                    duration: 10000,
                }
            );
        });
    };

    // 1️⃣ Effect to toast NEW notifications immediately when they arrive
    useEffect(() => {
        if (!notifications?.length) {
            seenIdsRef.current.clear();
            return;
        }

        const newNotifications = notifications.filter(n => !seenIdsRef.current.has(n._id));

        if (newNotifications.length > 0) {
            console.log(`[ToastEngine] ${newNotifications.length} new notifications detected.`);

            // If it's just 1-3 new ones (like a fresh alert), toast immediately.
            // If it's a massive bulk load (like first login), we just mark them seen to avoid spam.
            if (newNotifications.length <= 3) {
                showNotifications(newNotifications);
            }

            // Mark them as seen so they aren't toasted again by this effect
            newNotifications.forEach(n => seenIdsRef.current.add(n._id));
        }
    }, [notifications]);

    // 2️⃣ Effect for the periodic reminder sequence (every 5 mins)
    useEffect(() => {
        const runSequence = () => {
            const currentNotifications = notificationsRef.current || [];
            const currentTasks = currentNotifications.filter(n => n.sourceType === "task");
            const currentMeetings = currentNotifications.filter(n => n.sourceType === "meeting");
            const currentVisits = currentNotifications.filter(n => n.sourceType === "visit");

            console.log("Running periodic notification sequence...");

            showNotifications(currentTasks);
            setTimeout(() => showNotifications(currentMeetings), 12000);
            setTimeout(() => showNotifications(currentVisits), 24000);
        };

        // We don't run immediately here because the first "new notification" effect 
        // will handle the initial toasts when notifications load.
        const interval = setInterval(runSequence, 300000);

        return () => clearInterval(interval);
    }, [router]);

    return null;
}