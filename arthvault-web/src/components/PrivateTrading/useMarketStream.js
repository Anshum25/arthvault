import { useEffect, useRef, useState } from "react";
import { api } from "./api";

// Live quotes over Server-Sent Events from our own API. The server decides freshness
// (LIVE / STALE / DISCONNECTED / CLOSED); this hook only adds a client-side check for a
// silent connection, so a dead tab never keeps showing "LIVE".
export default function useMarketStream(symbols, enabled) {
  const [quotes, setQuotes] = useState({});
  const [status, setStatus] = useState(null);
  const [connection, setConnection] = useState("idle");
  const [notice, setNotice] = useState(null);
  const lastEventAt = useRef(0);
  const key = symbols.join(",");

  useEffect(() => {
    if (!enabled || !key) {
      setConnection("idle");
      return undefined;
    }
    const es = new EventSource(api.streamUrl(key.split(",")), { withCredentials: true });
    setConnection("connecting");
    const seen = () => {
      lastEventAt.current = Date.now();
      setConnection("open");
    };
    es.onopen = seen;
    es.onerror = () => setConnection("reconnecting"); // EventSource retries by itself
    es.addEventListener("status", (e) => {
      seen();
      setStatus(JSON.parse(e.data));
    });
    es.addEventListener("quote", (e) => {
      seen();
      const q = JSON.parse(e.data);
      setQuotes((prev) => ({ ...prev, [q.symbol]: q }));
    });
    es.addEventListener("notice", (e) => {
      seen();
      setNotice(JSON.parse(e.data));
    });
    // The server sends a status event every 5 s; 15 s of silence means we lost it.
    const watchdog = setInterval(() => {
      if (lastEventAt.current && Date.now() - lastEventAt.current > 15000) setConnection("silent");
    }, 5000);
    return () => {
      clearInterval(watchdog);
      es.close();
    };
  }, [key, enabled]);

  // If our own connection to the server is not healthy, nothing is live.
  const healthy = connection === "open";
  const view = {};
  for (const [sym, q] of Object.entries(quotes)) {
    view[sym] = healthy ? q : { ...q, freshness: { ...q.freshness, status: "DISCONNECTED" } };
  }
  return { quotes: view, status, connection, notice };
}
