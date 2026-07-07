import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAttendanceStore = create(
    persist(
        (set, get) => ({
            record: null,
            date: null,

            setFromApi(data) {
                set({
                    date: data?.date || null,
                    record: data?.record || null
                });
            },

            clear() {
                set({ record: null, date: null });
            },

            // 🔹 derived helpers
            getUiState() {
                const r = get().record;

                if (!r) return "not_started";
                if (r.logoutAt) return "completed";
                if (r.status === "break") return "break";
                if (r.status === "active") return "active";

                return "not_started";
            }
        }),
        { name: "attendance-store" }
    )
);
