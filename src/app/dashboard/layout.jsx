// app/dashboard/layout.jsx
"use client";
import React, { useEffect } from "react";
import LayoutDashboard from "@/components/dashboard/LayoutDashboard";
import { USERTYPE } from "@/lib/constants";
import { useAuthStore } from "@/stores/useAuthStore";
import { useRouter } from "next/navigation";
import useSessionPoll from "@/hooks/useSessionPoll";
import toast from "react-hot-toast";
import SocketListener from "@/components/shared/SocketListener";

export default function AdminLayout({ children }) {
    const router = useRouter();
    const { user, accessToken, initializeAuth, clearAuth, initialized } = useAuthStore();
    // const { fetchNotifications } = useNotifications();

    // useEffect(() => {
    //     fetchNotifications();
    // }, []);

    useEffect(() => {
        initializeAuth();
    }, [initializeAuth]);

    useSessionPoll(10000);

    useEffect(() => {
        if (!initialized) return;

        // small delay is ok but not required now
        if (!accessToken) {
            clearAuth();
            router.replace("/");
            return;
        }

        if (user) {
            const allowed = [USERTYPE.EMPLOYEE, USERTYPE.ADMIN];
            if (!allowed.includes(user.role)) {
                toast.error("You are not authorized to access this page!");
                clearAuth();
                router.replace("/");
            }
        }
    }, [user, accessToken, router, clearAuth, initialized]);

    if (!accessToken || !user) return null;

    return <LayoutDashboard>
        <SocketListener />
        {/* <NotificationToastEngine /> */}
        {children}
    </LayoutDashboard>

}
