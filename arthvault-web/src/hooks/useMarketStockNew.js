import { notRecovered } from "../components/NotRecovered/NotRecovered";

function IsMarketOpen() {
    const now = new Date();
    const day = now.getDay();

    if (day == 6 || day == 0) {
        return false;
    }

    const ISTTimeInMillis = now.getTime();

    const startOfDayIST = new Date(ISTTimeInMillis);
    startOfDayIST.setHours(0, 0, 0, 0);

    const timeDifferenceInMillis = ISTTimeInMillis - startOfDayIST.getTime();

    const minutesPassed = Math.floor(timeDifferenceInMillis / (1000 * 60));

    if (minutesPassed >= 540 && minutesPassed <= 930) {
        return true;
    }

    return false;
}

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   useMarketStockNew: the hook declaration, its state/refs (wsRef, connection, config...), effects and return value were lost.
   Only these inner functions survived:
   (GetWebSocketData body was lost entirely.)

async function GetCloseArray() {
        if (!configRef.current || closeRef.current.length > 0) return;

        if (is_index) {
            const data = await IndexPrice(symbol);
            if (!data.error) {
                closeRef.current = data.closearray;
            }
        }
        else {
            const config = configRef.current;
            const data = await StockPrice(config.exchange, config.code);
            if (!data.error) {
                closeRef.current = data.closearray;
            }
        }

    }
// [lines missing]

function GetWebSocketConnection() {
        // console.log("===== GET WEBSOCKET CONNECTION =====");
        // console.log("CONNECTION STATUS is", connection, wsRef);

        if (connection || wsRef?.current) return;

        // console.log("CREATE NEW WEBSOCKET CONNECTION");
        let socket = new WebSocket(LIVEFEED_BASE_URL);
        wsRef.current = socket;

        socket.onopen = () => {
            // console.log("OPEN ON WEBSOCKET");
            // console.log('===== CONNECTION ESTABLISHED =====')
            setConnection(true);
        };

        socket.onclose = () => {
            // console.log("CLOSE ON WEBSOCKET");
            wsRef.current = false;
            setConnection(false);
        };

        socket.onerror = () => {
            // console.log("ERROR ON WEBSOCKET");
            wsRef.current = false;
            setConnection(false);
        };
    }
// [lines missing]
function GetWebSocketData() { return notRecovered("GetWebSocketData"); }
// [lines missing]

function CloseWebSocketData() {

        // console.log('CLOSE SOCKET DATA FOR', symbol);
        if (!wsRef.current || wsRef.current.readyState !== 1 || !configRef.current) return;

        const ws = wsRef.current;
        const config = configRef.current;
        // console.log('UNSUBSCRIBE',symbol,config);

        ws.send(
            JSON.stringify({
                a: "unsubscribe",
                v: [[config.exchange, config.code]],
                m: "marketdata",
            })
        );

        if (WEBSOCKET_INTERVAL) {
            clearInterval(WEBSOCKET_INTERVAL);
        }

    }
// [lines missing]

function CloseWebSocketConnection() {
        // console.log("===== CLOSE WEBSOCKET CONNECTION =====");

        const ws = wsRef.current;

        // console.log("WEB SOCKET =>", ws);

        if (!ws) return;
        // console.log("CLOSE SOCKET");

        if (ws.readyState === 1) {
            ws.close();
            setConnection(false);
        }
    }
*/
export default function useMarketStockNew(symbol, is_index) {
  return notRecovered("useMarketStockNew");
}
