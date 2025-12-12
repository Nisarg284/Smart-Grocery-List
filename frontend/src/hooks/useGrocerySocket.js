import { useEffect, useState, useRef } from 'react';
import SockJS from 'sockjs-client';
import { Stomp } from '@stomp/stompjs';

const useGrocerySocket = (groupId, onEventReceived) => {
    const [connected, setConnected] = useState(false);
    const stompClientRef = useRef(null);
    const onEventReceivedRef = useRef(onEventReceived);

    // Keep the callback ref updated
    useEffect(() => {
        onEventReceivedRef.current = onEventReceived;
    }, [onEventReceived]);

    useEffect(() => {
        if (!groupId) return;

        const socket = new SockJS('http://localhost:8080/ws');
        const client = Stomp.over(socket);

        // client.debug = () => {}; // Disable debug logs

        const token = localStorage.getItem('token');
        const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

        client.connect(
            headers,
            () => {
                console.log('Connected to WebSocket');
                setConnected(true);

                client.subscribe(`/topic/list/${groupId}`, (message) => {
                    const event = JSON.parse(message.body);
                    if (onEventReceivedRef.current) {
                        onEventReceivedRef.current(event);
                    }
                });
            },
            (error) => {
                console.error('WebSocket error:', error);
                setConnected(false);
            }
        );

        stompClientRef.current = client;

        return () => {
            if (client) {
                try {
                    client.disconnect();
                } catch (e) {
                    console.warn("Error disconnecting", e);
                }
            }
            setConnected(false);
        };
    }, [groupId]);

    const sendMessage = (destination, payload) => {
        if (stompClientRef.current && stompClientRef.current.connected) {
            stompClientRef.current.send(destination, {}, JSON.stringify(payload));
        }
    };

    return { sendMessage, connected };
};

export default useGrocerySocket;
