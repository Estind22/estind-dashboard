"use client"

import { getMeetDueText } from "@/lib/notifications/getDueText"
import { MdPhone } from "react-icons/md"
import { useState, useRef } from "react"

export default function MeetingToast({
    title,
    message,
    urgency,
    dueAt,
    onView,
    fullWidth = false
}) {

    const styleMap = {
        overdue: {
            bg: "bg-gradient-to-br from-red-50 to-red-50",
            border: "border-red-700",
            text: "text-red-700",
            icon: "text-red-600",
            iconBg: "bg-red-100",
        },
        critical: {
            bg: "bg-gradient-to-br from-yellow-50 to-yellow-50",
            border: "border-yellow-700",
            text: "text-yellow-700",
            icon: "text-yellow-600",
            iconBg: "bg-yellow-100",
        },
        warning: {
            bg: "bg-gradient-to-br from-blue-50 to-blue-50",
            border: "border-blue-700",
            text: "text-blue-700",
            icon: "text-blue-600",
            iconBg: "bg-blue-100",
        },
    }

    const style = styleMap[urgency.level]

    const [hide, setHide] = useState(false)
    const [translateX, setTranslateX] = useState(0)
    const startX = useRef(null)

    const handleStart = (clientX) => {
        startX.current = clientX
    }

    const handleMove = (clientX) => {
        if (startX.current === null) return

        const diff = clientX - startX.current

        if (diff > 0) {
            setTranslateX(diff)
        }
    }

    const handleEnd = () => {
        if (translateX > 120) {
            setTranslateX(400)
            setTimeout(() => setHide(true), 200)
        } else {
            setTranslateX(0)
        }
        startX.current = null
    }

    if (hide) return null

    return (
        <div
            onMouseDown={(e) => handleStart(e.clientX)}
            onMouseMove={(e) => handleMove(e.clientX)}
            onMouseUp={handleEnd}
            onMouseLeave={handleEnd}

            onTouchStart={(e) => handleStart(e.touches[0].clientX)}
            onTouchMove={(e) => handleMove(e.touches[0].clientX)}
            onTouchEnd={handleEnd}

            style={{ transform: `translateX(${translateX}px)` }}

            className={`
                cursor-pointer
                flex items-center gap-4 border-2 ${style.border}
                ${fullWidth ? "w-full" : "w-[320px]"}
                px-4 py-3
                rounded-xl
                ${style.bg}
                transition-transform duration-200 ease-out
            `}
        >
            {/* Icon */}
            <div
                className={`
                    flex items-center justify-center
                    w-10 h-10
                    rounded-lg
                    ${style.iconBg}
                    shrink-0
                `}
            >
                <MdPhone className={`w-6 h-6 ${style.icon}`} />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <p className={`text-xs font-semibold ${style.text}`}>
                    {getMeetDueText(dueAt)}
                </p>

                <p className="text-sm font-semibold text-gray-900 truncate">
                    {title}
                </p>

                <p className="text-xs text-gray-600 truncate">
                    {message}
                </p>
            </div>

            {/* Action */}
            <button
                onClick={onView}
                className={`
                    text-xs font-medium
                    px-3 py-1
                    rounded-md
                    ${style.text}
                    hover:bg-white/60
                    transition
                `}
            >
                View
            </button>
        </div>
    )
}

// import { getMeetDueText } from "@/lib/notifications/getDueText"
// import { MdPhone } from "react-icons/md"

// export default function MeetingToast({
//     title,
//     message,
//     urgency,
//     dueAt,
//     onView,
//     fullWidth = false
// }) {
//     const styleMap = {
//         overdue: {
//             bg: "bg-gradient-to-br from-red-50 to-red-50",
//             border: "border-red-700",
//             text: "text-red-700",
//             icon: "text-red-600",
//             iconBg: "bg-red-100",
//         },
//         critical: {
//             bg: "bg-gradient-to-br from-yellow-50 to-yellow-50",
//             border: "border-yellow-700",
//             text: "text-yellow-700",
//             icon: "text-yellow-600",
//             iconBg: "bg-yellow-100",
//         },
//         warning: {
//             bg: "bg-gradient-to-br from-blue-50 to-blue-50",
//             border: "border-blue-700",
//             text: "text-blue-700",
//             icon: "text-blue-600",
//             iconBg: "bg-blue-100",
//         },
//     }

//     const style = styleMap[urgency.level]

//     return (
//         <div
//             className={`
//                 flex items-center gap-4 border-2 ${style.border}
//                 ${fullWidth ? "w-full" : "w-[320px]"}
//                 px-4 py-3
//                 rounded-xl
//                 ${style.bg}
//             `}
//         >
//             {/* Icon */}
//             <div
//                 className={`
//                     flex items-center justify-center
//                     w-10 h-10
//                     rounded-lg
//                     ${style.iconBg}
//                     shrink-0
//                 `}
//             >
//                 <MdPhone className={`w-6 h-6 ${style.icon}`} />
//             </div>

//             {/* Content */}
//             <div className="flex-1 min-w-0">
//                 <p className={`text-xs font-semibold ${style.text}`}>
//                     {getMeetDueText(dueAt)}
//                 </p>

//                 <p className="text-sm font-semibold text-gray-900 truncate">
//                     {title}
//                 </p>

//                 <p className="text-xs text-gray-600 truncate">
//                     {message}
//                 </p>
//             </div>

//             {/* Action */}
//             <button
//                 onClick={onView}
//                 className={`
//                     text-xs font-medium
//                     px-3 py-1
//                     rounded-md
//                     ${style.text}
//                     hover:bg-white/60
//                     transition
//                 `}
//             >
//                 View
//             </button>
//         </div>
//     )
// }
