import { useEffect, useRef, useState } from "react";
function useRealtime(token, onEvent, onFallbackPoll) {
  const [wsConnected, setWsConnected] = useState(false);
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const onEventRef = useRef(onEvent);
  const onPollRef = useRef(onFallbackPoll);
  useEffect(() => {
    onEventRef.current = onEvent;
  }, [onEvent]);
  useEffect(() => {
    onPollRef.current = onFallbackPoll;
  }, [onFallbackPoll]);
  useEffect(() => {
    if (!token) {
      setWsConnected(false);
      setOnlineUserIds([]);
      return;
    }
    let closedByUser = false;
    let ws = null;
    let reconnectTimer = null;
    let pingTimer = null;
    let pollTimer = null;
    let attempts = 0;
    const startFallbackPolling = () => {
      if (pollTimer) return;
      pollTimer = setInterval(() => {
        onPollRef.current?.();
      }, 6e3);
    };
    const stopFallbackPolling = () => {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    };
    const connect = () => {
      if (closedByUser) return;
      const apiBase = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
      let url;
      if (apiBase) {
        const parsed = new URL(apiBase, window.location.origin);
        const proto = parsed.protocol === "https:" ? "wss:" : "ws:";
        url = `${proto}//${parsed.host}/ws`;
      } else {
        const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
        url = `${proto}//${window.location.host}/ws`;
      }
      try {
        ws = new WebSocket(url);
      } catch {
        startFallbackPolling();
        return;
      }
      ws.onopen = () => {
        attempts = 0;
        ws?.send(JSON.stringify({ type: "auth", token }));
      };
      ws.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          if (parsed.type === "pong") return;
          if (parsed.type === "auth:ready") {
            setWsConnected(true);
            setOnlineUserIds(parsed.onlineUserIds);
            stopFallbackPolling();
          } else if (parsed.type === "presence:sync") {
            setOnlineUserIds(parsed.onlineUserIds);
          }
          onEventRef.current(parsed);
        } catch {
        }
      };
      ws.onclose = () => {
        setWsConnected(false);
        if (pingTimer) {
          clearInterval(pingTimer);
          pingTimer = null;
        }
        if (!closedByUser) {
          startFallbackPolling();
          const delay = Math.min(1e4, 1200 * Math.pow(1.6, attempts));
          attempts += 1;
          reconnectTimer = setTimeout(connect, delay);
        }
      };
      ws.onerror = () => {
        ws?.close();
      };
      pingTimer = setInterval(() => {
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: "ping" }));
        }
      }, 25e3);
    };
    connect();
    return () => {
      closedByUser = true;
      stopFallbackPolling();
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (pingTimer) clearInterval(pingTimer);
      ws?.close();
    };
  }, [token]);
  return { wsConnected, onlineUserIds };
}
export {
  useRealtime
};
