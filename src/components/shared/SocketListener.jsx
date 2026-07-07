"use client";
import { useEffect, useRef } from "react";
import { socket } from "@/lib/socket";
import { useNotifications } from "@/hooks/useNotifications";
import { useAuthStore } from "@/stores/useAuthStore";
import { useQueryClient } from "@tanstack/react-query";
import { useWhatsAppStore } from "@/stores/useWhatsAppStore";

const NOTIFY_SOUND = "/sounds/message_notify.mp3";

export default function SocketListener() {
    // const queryClient = useQueryClient();
    // const { fetchNotifications } = useNotifications();
    // const { user } = useAuthStore();
    // const { activeConversationId } = useWhatsAppStore();
    // const joinedRef = useRef(false);
    // const joinedCompanyRef = useRef(false);

    // const activeIdRef = useRef(null);

    // useEffect(() => {
    //     activeIdRef.current = activeConversationId;
    // }, [activeConversationId]);

    // useEffect(() => {
    //     if (!user?._id) return;

    //     // connect only once
    //     if (!socket.connected) {
    //         socket.connect();
    //     }

    //     // join only once per user
    //     if (!joinedRef.current) {
    //         console.log("🟢 [SOCKET] joining user room", user._id);
    //         socket.emit("join", { userId: user._id });
    //         joinedRef.current = true;
    //     }

    //     if (!joinedCompanyRef.current) {
    //         socket.emit("join:company", { companyId: user.company });
    //         joinedCompanyRef.current = true;
    //     }

    //     const onWhatsAppIncoming = (payload) => {
    //         // console.log("📩 [SOCKET] whatsapp:incoming → refresh leads", payload);
    //         queryClient.invalidateQueries(["leads"]);

    //         // GLOBAL NOTIFICATION SOUND LOGIC
    //         // play logic:
    //         // 1. Tab is hidden
    //         // 2. OR User is not on the whatsapp chats page
    //         // 3. OR User is on whatsapp page but a DIFFERENT (or no) chat is active

    //         const isTabHidden = document.hidden;
    //         const isNotOnWhatsappPage = !window.location.pathname.includes("/dashboard/whatsapp/chats");
    //         const isDifferentChat = activeIdRef.current !== payload.conversationId?.toString();

    //         if (isTabHidden || isNotOnWhatsappPage || isDifferentChat) {
    //             console.log(`🎵 [GLOBAL] Playing NOTIFY sound. Hidden: ${isTabHidden}, PathMatch: ${isNotOnWhatsappPage}, Different: ${isDifferentChat}`);
    //             try {
    //                 const audio = new Audio(NOTIFY_SOUND);
    //                 audio.play().catch(e => console.log("Global Notify sound failed", e));
    //             } catch (e) {
    //                 console.error("Global Audio Error", e);
    //             }
    //         }
    //     };

    //     const onNew = () => {
    //         console.log("📩 [SOCKET] notification:new");
    //         fetchNotifications();
    //     };

    //     const onSync = () => {
    //         console.log("📩 [SOCKET] notification:sync");
    //         fetchNotifications();
    //     };

    //     socket.on("notification:new", onNew);
    //     socket.on("notification:sync", onSync);
    //     socket.on("whatsapp:incoming", onWhatsAppIncoming);

    //     return () => {
    //         socket.off("notification:new", onNew);
    //         socket.off("notification:sync", onSync);
    //         socket.off("whatsapp:incoming", onWhatsAppIncoming);

    //         // optional: disconnect only if you want hard cleanup on logout
    //         // socket.disconnect();
    //         joinedRef.current = false;
    //         joinedCompanyRef.current = false;
    //     };
    // }, [user?._id, user?.company]); // 🔑 only depend on user id

    return null;
}
