import { create } from "zustand";
import { persist } from "zustand/middleware";

export const usePropertiesTableStore = create(
  persist(
    (set, get) => ({
      visibleColumns: [
        "name",
        "project",
        "propertyType",
        "listingType",
        "category",
        "bedrooms",
        "builtUp",
        "facing",
        "direction",
        "area",
        "price",
        "basic",
        "allowedTenants",
        "location",
        "ownerDetails",
        "amenities",
        "status",
        "inventoryDate",
        "timeline",
      ],
      pageSize: 25,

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
            "project",
            "propertyType",
            "listingType",
            "category",
            "bedrooms",
            "builtUp",
            "facing",
            "direction",
            "area",
            "price",
            "basic",
            "allowedTenants",
            "location",
            "ownerDetails",
            "amenities",
            "status",
            "inventoryDate",
            "timeline",
          ],
        }),
    }),
    {
      name: "properties-table-columns",
    }
  )
);
