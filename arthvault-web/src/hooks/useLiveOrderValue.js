import { notRecovered } from "../components/NotRecovered/NotRecovered";

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   useLiveOrderValue: the hook declaration, its state/refs (wsRef, connection, config...), effects and return value were lost.
   Only these inner functions survived:
   (GetWebSocketData body was lost entirely.)

function GetConfig() {
        return new Promise(async (resolve, reject) => {

            if (orders.length === 0) resolve(false);
            const symbol_array = (orders || []).map((o) => { return o.symbol });
            const config = await GetBulkStockConfig(symbol_array);
            resolve(config);
        });
    }
// [lines missing]

function GetWebSocketConnection() {

        if (!config) return;

        let socket = new WebSocket(LIVEFEED_BASE_URL);

        socket.onopen = () => {
            wsRef.current = socket;
            setConnection(true);
        }

        socket.onerror = () => {
            wsRef.current = false;
            setConnection(false);
        }
    }
// [lines missing]
function GetWebSocketData() { return notRecovered("GetWebSocketData"); }
// [lines missing]

function CloseWebSocket() {

        const ws = wsRef.current;

        if (!ws) return;

        ws.close();
        setConnection(false);

        if (WEBSOCKET_INTERVAL) {
            clearInterval(WEBSOCKET_INTERVAL);
        };

    }
*/
export default function useLiveOrderValue(account_code) {
  return notRecovered("useLiveOrderValue");
}
