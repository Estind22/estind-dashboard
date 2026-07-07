'use client';
import { useEffect } from 'react';

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL;

export default function usePushHeartbeat(currentUser) {
    useEffect(() => {
        if (!currentUser) return;
        const deviceId = localStorage.getItem('crm_device_id');
        if (!deviceId) return;
        let interval = null;

        async function sendHeartbeat() {
            try {
                await fetch(`${BACKEND}/push/heartbeat`, {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({ deviceId, sessionId: currentUser.sessionId })
                });
            } catch (e) { console.warn('heartbeat failed', e); }
        }

        sendHeartbeat();
        interval = setInterval(sendHeartbeat, 30 * 1000);

        const onUnload = async () => {
            try {
                await fetch(`${BACKEND}/push/unclaim`, {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({ deviceId })
                });
            } catch (e) { /* best effort */ }
        };
        window.addEventListener('beforeunload', onUnload);

        return () => {
            clearInterval(interval);
            window.removeEventListener('beforeunload', onUnload);
            onUnload();
        };
    }, [currentUser]);
}
