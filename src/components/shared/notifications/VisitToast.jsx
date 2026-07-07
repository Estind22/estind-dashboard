"use client"

import { MdLocationOn } from "react-icons/md"
import { getDueText } from "@/lib/notifications/getDueText"
import { useState, useRef } from "react"

export default function VisitToast({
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
      bg: "bg-gradient-to-br from-orange-50 to-orange-50",
      border: "border-orange-700",
      text: "text-orange-700",
      icon: "text-orange-600",
      iconBg: "bg-orange-100",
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

  const handleStart = (x) => (startX.current = x)
  const handleMove = (x) => {
    if (startX.current === null) return
    const diff = x - startX.current
    if (diff > 0) setTranslateX(diff)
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
        cursor-pointer flex items-center gap-4 border-2 ${style.border}
        ${fullWidth ? "w-full" : "w-[320px]"}
        px-4 py-3 rounded-xl ${style.bg}
        transition-transform duration-200 ease-out
      `}
    >
      <div className={`w-10 h-10 flex items-center justify-center rounded-lg ${style.iconBg}`}>
        <MdLocationOn className={`w-6 h-6 ${style.icon}`} />
      </div>

      <div className="flex-1 min-w-0">
        <p className={`text-xs font-semibold ${style.text}`}>
          {getDueText(dueAt)}
        </p>
        <p className="text-sm font-semibold text-gray-900 truncate">{title}</p>
        <p className="text-xs text-gray-600 truncate">{message}</p>
      </div>

      <button
        onClick={onView}
        className={`text-xs font-medium px-3 py-1 rounded-md ${style.text} hover:bg-white/60`}
      >
        View
      </button>
    </div>
  )
}