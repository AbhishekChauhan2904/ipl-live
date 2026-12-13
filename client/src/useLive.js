import { useEffect, useRef, useState } from "react";
// WebSocket with auto-reconnect. onNotification is read via ref so the socket isn't re-created on every render.
export default function useLive(token, onNotification) {
  const [match, setMatch] = useState(null);
  const [live, setLive] = useState(false);
  const cb = useRef(onNotification);
  cb.current = onNotification;
  useEffect(() => {
    if (!token) return;
    let ws,
      timer,
      stop = false;
    const open = () => {
      const proto = location.protocol === "https:" ? "wss" : "ws";
      ws = new WebSocket(`${proto}://${location.host}/ws?token=${token}`);
      ws.onopen = () => setLive(true);
      ws.onmessage = (e) => {
        const m = JSON.parse(e.data);
        if (m.type === "match") setMatch(m.data);
        if (m.type === "notification") cb.current(m.data);
      };
      ws.onclose = () => {
        setLive(false);
        if (!stop) timer = setTimeout(open, 2000);
      };
    };
    open();
    return () => {
      stop = true;
      clearTimeout(timer);
      ws?.close();
    };
  }, [token]);
  return { match, live };
}
