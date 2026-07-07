// export function formatMinutes(mins) {
//     const hrs = Math.floor(mins / 60)
//     const minsLeft = mins % 60

//     if (hrs > 0 && minsLeft > 0) {
//         return `${hrs} hr${hrs > 1 ? "s" : ""} ${minsLeft} min${minsLeft > 1 ? "s" : ""}`
//     }

//     if (hrs > 0) {
//         return `${hrs} hr${hrs > 1 ? "s" : ""}`
//     }

//     return `${mins} min${mins > 1 ? "s" : ""}`
// }

export function formatMinutes(totalMins) {
    const days = Math.floor(totalMins / (24 * 60))
    const remainingAfterDays = totalMins % (24 * 60)

    const hrs = Math.floor(remainingAfterDays / 60)
    const mins = remainingAfterDays % 60

    const parts = []

    if (days > 0) {
        parts.push(`${days} day${days > 1 ? "s" : ""}`)
    }

    if (hrs > 0) {
        parts.push(`${hrs} hr${hrs > 1 ? "s" : ""}`)
    }

    if (mins > 0 || parts.length === 0) {
        parts.push(`${mins} min${mins > 1 ? "s" : ""}`)
    }

    return parts.join(" ")
}

export function getDueText(dueAt) {
    if (!dueAt) return "Due time not set"

    const due = new Date(dueAt).getTime()
    if (Number.isNaN(due)) return "Due time invalid"

    const now = Date.now()
    const diffMin = Math.round((due - now) / 60000)

    if (diffMin === 0) return "Due now"

    if (diffMin < 0) {
        return `Overdue by ${formatMinutes(Math.abs(diffMin))}`
    }

    return `Due in next ${formatMinutes(diffMin)}`
}

export function getMeetDueText(dueAt) {
    if (!dueAt) return "Due time not set"

    const due = new Date(dueAt).getTime()
    if (Number.isNaN(due)) return "Due time invalid"

    const now = Date.now()
    const diffMin = Math.round((due - now) / 60000)

    if (diffMin < 0) {
        return `Missed meeting scheduled ${formatMinutes(Math.abs(diffMin))} ago`
    }

    if (diffMin <= 1) return `Meeting about to start in ${formatMinutes(Math.abs(diffMin))} min`

    if (diffMin <= 15) return `Meeting scheduled in ${formatMinutes(Math.abs(diffMin))} min from now`



    return `Due in next ${formatMinutes(diffMin)}`
}