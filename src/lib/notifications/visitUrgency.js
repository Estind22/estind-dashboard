export function getVisitUrgency(dueAt) {
  const now = new Date().getTime();
  const due = new Date(dueAt).getTime();
  const diffMs = due - now;
  const diffMin = Math.floor(diffMs / 60000);

  // ---------- OVERDUE ----------
  if (diffMin <= 0) {
    return {
      level: "overdue",
      color: "red",
      text: "Visit time passed",
      dueTime: diffMin
    };
  }

  // ---------- CRITICAL (≤ 15 min) ----------
  if (diffMin <= 15) {
    return {
      level: "critical",
      color: "orange",
      text: `Visit in ${diffMin} min`,
      dueTime: diffMin
    };
  }

  // ---------- WARNING (≤ 60 min) ----------
  if (diffMin <= 60) {
    return {
      level: "warning",
      color: "blue",
      text: "Visit within 1 hour",
      dueTime: diffMin
    };
  }

  return null;
}