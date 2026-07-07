import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useLeadsTableStore = create(
  persist(
    (set, get) => ({
      visibleColumns: [
        "select",
        "sr",
        "name",
        "contact",
        "project",
        "property",
        "service",
        "destination",
        "travelDates",
        "source",
        "referralName",
        "status",
        "pipeline",
        "assignedTo",
        "actions",
      ],

      setVisibleColumns: (cols) => set({ visibleColumns: cols }),

      toggleColumn: (key) => {
        const current = get().visibleColumns;
        if (current.includes(key)) {
          set({ visibleColumns: current.filter((c) => c !== key) });
        } else {
          set({ visibleColumns: [...current, key] });
        }
      },

      resetColumns: () =>
        set({
          visibleColumns: [
            "select",
            "sr",
            "name",
            "contact",
            "service",
            "destination",
            "travelDates",
            "status",
            "assignedTo",
            "actions",
          ],
        }),
    }),
    {
      name: "leads-table-columns",
    }
  )
);
