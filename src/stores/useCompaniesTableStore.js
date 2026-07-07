import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useCompaniesTableStore = create(
  persist(
    (set, get) => ({
      visibleColumns: [
        "sr",
        "name",
        "stage",
        "industry",
        "planType",
        "userLimit",
        "pendingBalance",
        "nextDueDate",
        "periodEnd",
        "companyType",
        "active",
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
            "sr",
            "name",
            "stage",
            "industry",
            "planType",
            "pendingBalance",
            "nextDueDate",
            "companyType",
            "active",
            "actions",
          ],
        }),
    }),
    {
      name: "companies-table-columns",
    }
  )
);
