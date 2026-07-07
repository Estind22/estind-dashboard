import VisitToast from "./VisitToast"
import { useRouter } from "next/navigation"
import { getVisitUrgency } from "@/lib/notifications/visitUrgency"

export default function VisitNotificationList({ notifications, onClose }) {
  const router = useRouter()

  if (!notifications.length) {
    return (
      <div className="h-full flex items-center justify-center text-sm text-gray-500">
        No upcoming visits
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 w-full">
      {notifications.map((n) => (
        <VisitToast
          key={n._id}
          title={n.title}
          message={n.message}
          dueAt={n.dueAt}
          urgency={getVisitUrgency(n.dueAt)}
          fullWidth
          onView={() => {
            onClose()
            router.push(`/dashboard/leads/${n.relationId}`)
          }}
        />
      ))}
    </div>
  )
}