"use client";

import React from "react";
import DesktopWindowsIcon from "@mui/icons-material/DesktopWindows";
import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";
import TabletMacIcon from "@mui/icons-material/TabletMac";
import PublicIcon from "@mui/icons-material/Public";
import { formatDateWithTime } from "@/lib/services/dateFormat";

const DeviceIcon = ({ type }) => {
    if (type === "app" || type === "mobile") return <PhoneIphoneIcon className="text-blue-600" />;
    if (type === "tablet") return <TabletMacIcon className="text-purple-600" />;
    return <DesktopWindowsIcon className="text-green-600" />;
};

const DeviceLabel = ({ type }) => {
    return (
        <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full
        ${type === "app"
                    ? "bg-blue-100 text-blue-700"
                    : "bg-green-100 text-green-700"
                }`}
        >
            {type === "app" ? "APP" : "WEB"}
        </span>
    );
};

function ActiveSessions({ sessions = [] }) {
    return (
        <div className="bg-card border border-border rounded-2xl p-4 sm:p-6">
            <div className="mb-4">
                <h2 className="text-base sm:text-xl font-bold">
                    Active Sessions ({sessions.length})
                </h2>
                <p className="text-sm text-gray-500">
                    Devices currently logged into your account
                </p>
            </div>

            {sessions.length === 0 ? (
                <p className="text-center py-6 text-sm text-gray-500">
                    No active sessions found
                </p>
            ) : (
                <div className="space-y-3">
                    {sessions.map((session) => (
                        <div
                            key={session._id}
                            className="border border-border rounded-xl p-4
                         flex flex-col gap-3
                         sm:flex-row sm:items-center sm:justify-between
                         bg-card2 hover:bg-muted transition"
                        >
                            {/* LEFT */}
                            <div className="flex gap-3">
                                <div className="mt-1">
                                    <DeviceIcon type={session.deviceType} />
                                </div>

                                <div className="space-y-1 w-full">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <p className="font-semibold text-sm sm:text-base">
                                            {session.deviceName || "Unknown Device"}
                                        </p>
                                        <DeviceLabel type={session.deviceType} />
                                    </div>

                                    <p className="text-xs text-gray-500 max-w-full sm:max-w-[420px] break-all">
                                        {session.ua}
                                    </p>

                                    <div className="flex items-center gap-1 text-xs text-gray-500">
                                        <PublicIcon fontSize="inherit" />
                                        {session.ip || "-"}
                                    </div>
                                </div>
                            </div>

                            {/* RIGHT */}
                            <div className="text-xs text-gray-500 sm:text-right">
                                <p>Logged in on</p>
                                <p className="font-medium">
                                    {formatDateWithTime(session.createdAt)}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default ActiveSessions;


// "use client";

// import React from "react";
// import DesktopWindowsIcon from "@mui/icons-material/DesktopWindows";
// import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";
// import TabletMacIcon from "@mui/icons-material/TabletMac";
// import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
// import AccessTimeIcon from "@mui/icons-material/AccessTime";
// import PublicIcon from "@mui/icons-material/Public";
// import { IconButton, Tooltip } from "@mui/material";
// import { formatDateWithTime, formatRelativeTime } from "@/lib/services/dateFormat";

// const DeviceIcon = ({ type }) => {
//     if (type === "mobile") return <PhoneIphoneIcon className="text-blue-600" />;
//     if (type === "tablet") return <TabletMacIcon className="text-purple-600" />;
//     return <DesktopWindowsIcon className="text-green-600" />;
// };

// function ActiveSessions({ sessions = [] }) {

//     console.log("Active Sessions: ", sessions);

//     return (
//         <div className="bg-card border border-border rounded-2xl p-3 sm:p-6">
//             <div className="mb-4">
//                 <h2 className="text-base sm:text-xl font-bold">
//                     Active Sessions ({sessions.length})
//                 </h2>
//                 <p className="text-sm text-gray-500">
//                     Devices currently logged into your account
//                 </p>
//             </div>

//             {sessions.length === 0 ? (
//                 <div className="text-center py-6">
//                     <p className="text-gray-500 text-sm">
//                         No active sessions found
//                     </p>
//                 </div>
//             ) : (
//                 <div className="space-y-3">
//                     {sessions.map((session) => (
//                         <div
//                             key={session._id}
//                             className="bg-card2 border border-border rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
//                         >
//                             {/* LEFT */}
//                             <div className="flex items-start gap-3">
//                                 <div className="mt-1">
//                                     <DeviceIcon type={session.deviceType} />
//                                 </div>

//                                 <div className="space-y-1">
//                                     <p className="font-semibold text-sm sm:text-base">
//                                         {session.deviceName || "Unknown Device"}
//                                     </p>

//                                     <p className="text-xs text-gray-500 break-all">
//                                         {session.ua}
//                                     </p>

//                                     <div className="flex flex-wrap gap-3 text-xs text-gray-500 mt-1">
//                                         <div className="flex items-center gap-1">
//                                             <PublicIcon fontSize="inherit" />
//                                             {session.ip || "-"}
//                                         </div>

//                                         {/* <div className="flex items-center gap-1">
//                                             <AccessTimeIcon fontSize="inherit" />
//                                             Last seen {formatRelativeTime(session.lastSeenAt)}
//                                         </div> */}
//                                     </div>
//                                 </div>
//                             </div>

//                             {/* RIGHT */}
//                             <div className="flex items-center justify-between sm:justify-end gap-2">
//                                 <div className="text-xs text-gray-500">
//                                     <p>Logged In on:</p>
//                                     <p className="font-medium">
//                                         {formatDateWithTime(session.createdAt)}
//                                     </p>
//                                 </div>

//                                 {/* <Tooltip title="Delete session" arrow>
//                                     <IconButton
//                                         size="small"
//                                         className="bg-red-50 hover:bg-red-100"
//                                     >
//                                         <DeleteOutlineIcon
//                                             fontSize="small"
//                                             className="text-red-600"
//                                         />
//                                     </IconButton>
//                                 </Tooltip> */}
//                             </div>
//                         </div>
//                     ))}
//                 </div>
//             )}
//         </div>
//     );
// }

// export default ActiveSessions;
