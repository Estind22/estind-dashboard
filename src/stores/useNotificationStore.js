import { create } from "zustand";

export const useNotificationStore = create((set, get) => ({
    notifications: [],

    setNotifications: (list) => set({ notifications: list }),

    clearNotifications: () => set({ notifications: [] }),

    getBySource: (sourceType) => {
        return get().notifications.filter(
            (n) => n.sourceType === sourceType
        );
    }
}));
