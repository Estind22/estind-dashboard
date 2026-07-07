import TaskToast from "./TaskToast"
import { useRouter } from "next/navigation"
import { getTaskUrgency } from "@/lib/notifications/taskUrgency"

export default function TaskNotificationList({ notifications, onClose }) {
    const router = useRouter()

    if (!notifications.length) {
        return (
            <div className="h-full flex items-center justify-center text-sm text-gray-500">
                No pending tasks 🎉
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-3 w-full">
            {notifications.map((n) => (
                <TaskToast
                    key={n._id}
                    title={n.title}
                    message={n.message}
                    dueAt={n.dueAt}
                    urgency={getTaskUrgency(n.dueAt)}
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
