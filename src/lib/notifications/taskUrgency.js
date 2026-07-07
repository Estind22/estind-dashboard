export function getTaskUrgency(dueAt) {
  const now = new Date().getTime()
  const due = new Date(dueAt).getTime()
  const diffMs = due - now
  const diffMin = Math.floor(diffMs / 60000)

  if (diffMin <= 0) {
    return {
      level: "overdue",
      color: "red",
      text: "Task overdue"
    }
  }

  if (diffMin <= 5) {
    return {
      level: "critical",
      color: "yellow",
      text: `Task due in ${diffMin} min`
    }
  }

  if (diffMin <= 10) {
    return {
      level: "warning",
      color: "green",
      text: "Task due within 10 min"
    }
  }

  return null
}
