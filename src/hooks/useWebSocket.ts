import { useState, useEffect, useRef, useCallback } from 'react';

interface WebSocketMessage {
    tipo: string;
    data: any;
    timestamp?: string;
}

interface UseWebSocketOptions {
    onMessage?: (message: WebSocketMessage) => void;
    onConnect?: () => void;
    onDisconnect?: () => void;
    onError?: (error: Event) => void;
    reconnectInterval?: number;
    maxReconnectAttempts?: number;
}

export function useWebSocket(
    url: string,
    options: UseWebSocketOptions = {}
) {
    const [isConnected, setIsConnected] = useState(false);
    const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
    const [messages, setMessages] = useState<WebSocketMessage[]>([]);
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectAttemptsRef = useRef(0);
    const reconnectTimeoutRef = useRef<number | null>(null);

    const {
        onMessage,
        onConnect,
        onDisconnect,
        onError,
        reconnectInterval = 3000,
        maxReconnectAttempts = 5
    } = options;

    const connect = useCallback(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            return;
        }

        try {
            // Get token from localStorage
            const token = localStorage.getItem('access_token');
            const wsUrl = token ? `${url}?token=${token}` : url;

            wsRef.current = new WebSocket(wsUrl);

            wsRef.current.onopen = () => {
                console.log('WebSocket connected');
                setIsConnected(true);
                reconnectAttemptsRef.current = 0;
                onConnect?.();
            };

            wsRef.current.onmessage = (event) => {
                try {
                    const message: WebSocketMessage = JSON.parse(event.data);
                    setLastMessage(message);
                    setMessages(prev => [...prev.slice(-99), message]); // Keep last 100
                    onMessage?.(message);
                } catch (e) {
                    console.error('Failed to parse WebSocket message:', e);
                }
            };

            wsRef.current.onclose = () => {
                console.log('WebSocket disconnected');
                setIsConnected(false);
                onDisconnect?.();

                // Attempt to reconnect
                if (reconnectAttemptsRef.current < maxReconnectAttempts) {
                    reconnectAttemptsRef.current++;
                    console.log(`Reconnecting... attempt ${reconnectAttemptsRef.current}`);
                    reconnectTimeoutRef.current = setTimeout(connect, reconnectInterval);
                }
            };

            wsRef.current.onerror = (error) => {
                console.error('WebSocket error:', error);
                onError?.(error);
            };
        } catch (error) {
            console.error('Failed to create WebSocket:', error);
        }
    }, [url, onMessage, onConnect, onDisconnect, onError, reconnectInterval, maxReconnectAttempts]);

    const disconnect = useCallback(() => {
        if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
        }
        reconnectAttemptsRef.current = maxReconnectAttempts; // Prevent reconnection
        wsRef.current?.close();
    }, [maxReconnectAttempts]);

    const sendMessage = useCallback((message: object) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify(message));
        }
    }, []);

    const sendPing = useCallback(() => {
        sendMessage({ tipo: 'PING', timestamp: new Date().toISOString() });
    }, [sendMessage]);

    // Connect on mount
    useEffect(() => {
        connect();

        // Set up ping interval
        const pingInterval = setInterval(sendPing, 30000); // Ping every 30s

        return () => {
            clearInterval(pingInterval);
            disconnect();
        };
    }, [connect, disconnect, sendPing]);

    return {
        isConnected,
        lastMessage,
        messages,
        sendMessage,
        connect,
        disconnect
    };
}

// Helper hook for centro-specific WebSocket
export function useCentroWebSocket(centroId: number, options?: UseWebSocketOptions) {
    const baseUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8000';
    return useWebSocket(`${baseUrl}/ws/centro/${centroId}`, options);
}

// Helper hook for global WebSocket (admin)
export function useGlobalWebSocket(options?: UseWebSocketOptions) {
    const baseUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8000';
    return useWebSocket(`${baseUrl}/ws/global`, options);
}
