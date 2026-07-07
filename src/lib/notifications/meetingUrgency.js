export function getMeetingUrgency(dueAt) {
  const now = new Date().getTime()
  const due = new Date(dueAt).getTime()
  const diffMs = due - now
  const diffMin = Math.floor(diffMs / 60000)

  if (diffMin <= 0) {
    return {
      level: "overdue",
      color: "red",
        text: "Meeting missed",
      dueTime: diffMin
    }
  }

  if (diffMin <= 1) {
    return {
      level: "critical",
      color: "yellow",
        text: `Meeting about to start in ${diffMin} min`,
      dueTime: diffMin
    }
  }

  if (diffMin <= 15) {
    return {
      level: "warning",
      color: "blue",
        text: "Meeting scheduled in 15 min from now",
      dueTime: diffMin
    }
  }

  return null
}