"use client"
import { HiOutlineClipboardCheck } from "react-icons/hi"
import { getDueText } from "@/lib/notifications/getDueText"
import { useState, useRef } from "react"

export default function TaskToast({
    title,
    message,
    urgency,
    dueAt,
    onView,
    fullWidth = false
}) {

    const styleMap = {
        overdue: {
            bg: "bg-gradient-to-br from-red-50 to-red-100",
            text: "text-red-700",
            icon: "text-red-600",
            iconBg: "bg-red-100",
        },
        critical: {
            bg: "bg-gradient-to-br from-yellow-50 to-yellow-100",
            text: "text-yellow-700",
            icon: "text-yellow-600",
            iconBg: "bg-yellow-100",
        },
        warning: {
            bg: "bg-gradient-to-br from-green-50 to-green-100",
            text: "text-green-700",
            icon: "text-green-600",
            iconBg: "bg-green-100",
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

        // only allow right swipe
        if (diff > 0) {
            setTranslateX(diff)
        }
    }

    const handleEnd = () => {
        if (translateX > 120) {
            setTranslateX(400)
            setTimeout(() => setHide(true), 200)
        }
        else {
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
                items-center gap-4
                ${fullWidth ? "w-full" : "w-[320px]"}
                px-4 py-3
                rounded-xl
                ${style.bg}
                flex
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
                <HiOutlineClipboardCheck className={`w-6 h-6 ${style.icon}`} />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <p className={`text-xs font-semibold ${style.text}`}>
                    {getDueText(dueAt)}
                </p>

                <p className="text-sm font-semibold text-gray-900 truncate">
                    {title}
                </p>

                <p className="text-xs text-gray-600 truncate">
                    {message}
                </p>
            </div>

            <div className="flex flex-col">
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

                <button
                    onClick={() => setHide(true)}
                    className={`
                        text-xs font-medium
                        px-3 py-1
                        rounded-md
                        ${style.text}
                        hover:bg-white/60
                        transition
                    `}
                >
                    Close
                </button>
            </div>
        </div>
    )
}


// "use client"
// import { HiOutlineClipboardCheck } from "react-icons/hi"
// import { getDueText } from "@/lib/notifications/getDueText"
// import { useState } from "react"

// export default function TaskToast({
//     title,
//     message,
//     urgency,
//     dueAt,
//     onView,
//     fullWidth = false
// }) {
//     const styleMap = {
//         overdue: {
//             bg: "bg-gradient-to-br from-red-50 to-red-100",
//             text: "text-red-700",
//             icon: "text-red-600",
//             iconBg: "bg-red-100",
//         },
//         critical: {
//             bg: "bg-gradient-to-br from-yellow-50 to-yellow-100",
//             text: "text-yellow-700",
//             icon: "text-yellow-600",
//             iconBg: "bg-yellow-100",
//         },
//         warning: {
//             bg: "bg-gradient-to-br from-green-50 to-green-100",
//             text: "text-green-700",
//             icon: "text-green-600",
//             iconBg: "bg-green-100",
//         },
//     }

//     const style = styleMap[urgency.level]

//     const [hide, setHide] = useState(false);

//     return (
//         <div
//             className={`
//                 items-center gap-4
//                 ${fullWidth ? "w-full" : "w-[320px]"}
//                 px-4 py-3
//                 rounded-xl
//                 ${style.bg}
//                 ${hide ? "hidden" : "flex"}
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
//                 <HiOutlineClipboardCheck className={`w-6 h-6 ${style.icon}`} />
//             </div>

//             {/* Content */}
//             <div className="flex-1 min-w-0">
//                 <p className={`text-xs font-semibold ${style.text}`}>
//                     {getDueText(dueAt)}
//                 </p>

//                 <p className="text-sm font-semibold text-gray-900 truncate">
//                     {title}
//                 </p>

//                 <p className="text-xs text-gray-600 truncate">
//                     {message}
//                 </p>
//             </div>

//             <div className="flex flex-col">
//                 {/* View */}
//                 <button
//                     onClick={onView}
//                     className={`
//                     text-xs font-medium
//                     px-3 py-1
//                     rounded-md
//                     ${style.text}
//                     hover:bg-white/60
//                     transition
//                 `}
//                 >
//                     View
//                 </button>
//                 {/* Close */}
//                 <button
//                     onClick={() => { setHide(true) }}
//                     className={`
//                     text-xs font-medium
//                     px-3 py-1
//                     rounded-md
//                     ${style.text}
//                     hover:bg-white/60
//                     transition
//                 `}
//                 >
//                     close
//                 </button>
//             </div>
//         </div>
//     )
// }
