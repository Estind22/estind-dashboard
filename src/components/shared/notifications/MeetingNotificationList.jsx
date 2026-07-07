import { useRouter } from "next/navigation"
import MeetingToast from "./MeetingToast"
import { getMeetingUrgency } from "@/lib/notifications/meetingUrgency"

export default function MeetingNotificationList({ notifications, onClose }) {
    const router = useRouter()

    if (!notifications.length) {
        return (
            <div className="h-full flex items-center justify-center text-sm text-gray-500">
                No meetings Scheduled
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-3 w-full">
            {notifications.map((n) => (
                <MeetingToast
                    key={n._id}
                    title={n.title}
                    message={n.message}
                    dueAt={n.dueAt}
                    urgency={getMeetingUrgency(n.dueAt)}
                    fullWidth
                    onView={() => {
                        onClose()
                        router.push(
                            `/dashboard/leads/${n.relationId}`
                        )
                    }}
                />
            ))}
        </div>
    )
}
