"use client";

import React from "react";
import InnerDashboardLayout from "@/components/dashboard/InnerDashboardLayout";
import { useUsers } from "@/hooks/useUsers";
import PersonIcon from "@mui/icons-material/Person";
import BusinessIcon from "@mui/icons-material/Business";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import BadgeIcon from "@mui/icons-material/Badge";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import { formatDateWithTime } from "@/lib/services/dateFormat";
import ActiveSessions from "./components/ActiveSessions";
import LogoutButton from "@/components/auth/LogoutButton";
import { Button } from "@mui/material";
import { useRouter } from "next/navigation";
import { SYSTEM_ROLES } from "@/lib/constants";

function page() {
    const router = useRouter();
    const { getUserDetails, getUserActiveSessions } = useUsers();

    const res = getUserDetails();
    const user = res?.data?.data?.user;

    const activeSessionsQ = getUserActiveSessions(user?._id);
    const activeSessions = activeSessionsQ?.data?.data?.activeSessions;

    if (!user) return null;

    return (
        <InnerDashboardLayout>
            <div className="max-w-5xl mx-auto py-4 sm:p-4">
                {/* Header */}
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-bold">My Profile</h1>
                        <p className="text-sm text-gray-500">
                            View your account information
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        {
                            user?.systemRole == SYSTEM_ROLES.COMPANY_ADMIN &&
                            <Button
                                variant="outlined"
                                onClick={() => router.push("/dashboard/settings/security")}
                                sx={{ whiteSpace: "nowrap" }}
                            >
                                Change Password
                            </Button>
                        }
                        <div className="hidden sm:block">
                            <LogoutButton />
                        </div>
                    </div>
                </div>

                {/* Main Card */}
                <div className="bg-card border border-border rounded-2xl p-3 sm:p-6 pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                        {/* ===== Profile Image Section ===== */}
                        <div className="flex flex-col items-center justify-center gap-3">
                            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-gray-100 border border-border flex items-center justify-center">
                                {/* future profile image */}
                                <PersonIcon className="text-gray-400" style={{ fontSize: 60 }} />
                            </div>

                            <div className="text-center">
                                <p className="text-lg font-semibold">{user.name}</p>
                                <p className="text-sm text-gray-500 capitalize">
                                    {user.role}
                                </p>
                            </div>
                        </div>

                        {/* ===== Profile Details ===== */}
                        <div className="md:col-span-2 space-y-3 sm:space-y-4">
                            {/* Row 1 */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="bg-card2 rounded-xl p-3">
                                    <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                                        <BadgeIcon fontSize="small" />
                                        Unique ID
                                    </div>
                                    <p className="font-semibold">
                                        {user.uniqueId}
                                    </p>
                                </div>

                                <div className="bg-card2 rounded-xl p-3">
                                    <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                                        <EmailIcon fontSize="small" />
                                        Email
                                    </div>
                                    <p className="font-semibold break-all">
                                        {user.email}
                                    </p>
                                </div>
                            </div>

                            {/* Row 2 */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="bg-card2 rounded-xl p-3">
                                    <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                                        <PhoneIcon fontSize="small" />
                                        Phone Number
                                    </div>
                                    <p className="font-semibold">
                                        {user.phoneNo || "-"}
                                    </p>
                                </div>

                                <div className="bg-card2 rounded-xl p-3">
                                    <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                                        <BusinessIcon fontSize="small" />
                                        Company
                                    </div>
                                    <p className="font-semibold">
                                        {user.company?.name || "-"}
                                    </p>
                                </div>
                            </div>

                            {/* Row 3 */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="bg-card2 rounded-xl p-3">
                                    <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                                        <CalendarMonthIcon fontSize="small" />
                                        Account Created
                                    </div>
                                    <p className="font-semibold">
                                        {formatDateWithTime(user.createdAt)}
                                    </p>
                                </div>

                                <div className="bg-card2 rounded-xl p-3">
                                    <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                                        <CalendarMonthIcon fontSize="small" />
                                        Last Updated
                                    </div>
                                    <p className="font-semibold">
                                        {formatDateWithTime(user.updatedAt)}
                                    </p>
                                </div>
                            </div>

                            {/* Status */}
                            <div className="bg-card2 rounded-xl p-3">
                                <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                                    Account Status
                                </div>
                                <span
                                    className={`inline-flex px-2 py-1 rounded-md text-xs font-semibold ${user.active
                                        ? "bg-green-100 text-green-700"
                                        : "bg-red-100 text-red-700"
                                        }`}
                                >
                                    {user.active ? "Active" : "Inactive"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {activeSessions?.length > 0 && (
                    <div className="mt-2 sm:mt-6">
                        <ActiveSessions sessions={activeSessions} />
                    </div>
                )}
                <div className="sm:hidden mt-4 px-1 flex justify-center">
                    <LogoutButton />
                </div>
            </div>
        </InnerDashboardLayout>
    );
}

export default page;
