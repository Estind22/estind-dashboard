// src/stores/useWhatsAppStore.js
import { create } from "zustand";

/**
 * Global store to track the state of WhatsApp chats across the dashboard.
 * Used primarily for global notifications so we don't play the notify sound
 * if the user is already looking at the chat.
 */
export const useWhatsAppStore = create((set) => ({
    activeConversationId: null,

    // Lead Chat Drawer State
    isLeadChatOpen: false,
    selectedLeadForChat: null,

    setActiveConversationId: (id) => {
        set({ activeConversationId: id ? id.toString() : null });
    },

    openLeadChat: (lead) => {
        set({
            selectedLeadForChat: lead,
            isLeadChatOpen: true
        });
    },

    closeLeadChat: () => {
        set({
            isLeadChatOpen: false,
            selectedLeadForChat: null
        });
    },

    clearActiveConversation: () => {
        set({ activeConversationId: null });
    }
}));
