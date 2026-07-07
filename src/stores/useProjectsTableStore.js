import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useProjectsTableStore = create(
  persist(
    (set, get) => ({
      visibleColumns: [
        "name",
        "status",
        "category",
        "propertiesCount",
        "possessionDate",
        "lastUpdated",
      ],
      pageSize: 10,

      setVisibleColumns: (cols) => set({ visibleColumns: cols }),
      setPageSize: (size) => set({ pageSize: size }),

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
            "name",
            "status",
            "category",
            "propertiesCount",
            "possessionDate",
            "lastUpdated",
          ],
        }),
    }),
    {
      name: "projects-table-columns",
    }
  )
);
