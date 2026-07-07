const shown = new Map()

export function shouldShowToast(notificationId, level) {
    const prev = shown.get(notificationId)

    if (!prev) {
        shown.set(notificationId, level)
        return true
    }

    // same level already shown
    if (prev === level) return false

    // level change hua (green → yellow → red)
    shown.set(notificationId, level)
    return true
}
