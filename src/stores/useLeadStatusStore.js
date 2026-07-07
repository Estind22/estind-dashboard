import { create } from "zustand";

export const useLeadStatusStore = create((set, get) => ({
    leadStatuses: [],
    roleLabels: {
        company_admin: "Company Admin",
        sales_manager: "Sales Manager",
        team_leader: "Team Leader",
        sales_executive: "Sales Executive",
    },

    setLeadStatuses: (list) => set({ leadStatuses: list }),
    setRoleLabels: (labels) => set({ roleLabels: labels }),
}));
