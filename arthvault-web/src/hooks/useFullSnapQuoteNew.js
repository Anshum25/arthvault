import { notRecovered } from "../components/NotRecovered/NotRecovered";

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   useFullSnapQuoteNew: the hook declaration, its state/refs (wsRef, connection, config...), effects and return value were lost.
   Only these inner functions survived:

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

function GetWebSocketData() {
        // console.log('GET SOCKET DATA FOR', symbol)
        // console.log(connection, wsRef);
        if (!connection || !wsRef.current || wsRef.current.readyState !== 1 || !configRef.current) return;

        const ws = wsRef.current;
        const config = configRef.current;

        ws.onmessage = (response) => {
            var reader = new FileReader();
            reader.readAsArrayBuffer(response.data);

            let convertedData;

            reader.onloadend = async (event) => {
                let data = new Uint8Array(reader.result);

                if (response.data.size >= 166) {
                    convertedData = readFullSnapQuoteData(data)

                    let livedata = convertedData.livedata;
                    setStockData(livedata);
                }
            };
        };

        ws.send(
            JSON.stringify({
                a: "subscribe",
                v: [[config.exchange, config.code]],
                m: "full_snapquote",
            })
        );

        ws.onclose = () => {
            // console.log('CLOSE EVENT FIRE IN WEBSCOKET FOR', symbol)
            clearInterval(WEBSOCKET_INTERVAL);
        };

        WEBSOCKET_INTERVAL = setInterval(() => {
            if ((!ws && WEBSOCKET_INTERVAL) || ws.readyState === 3) {
                clearInterval(WEBSOCKET_INTERVAL);
                return;
            }
            ws.send(
                JSON.stringify({
                    a: "h",
                    v: [[config.exchange, config.code]],
                    m: "",
                })
            );
        }, 10 * 10 * 1000 * 1000);
    }
// [lines missing]

function CloseWebSocketData() {

        console.log('CLOSE SOCKET DATA FOR', symbol);
        if (!wsRef.current || wsRef.current.readyState !== 1 || !configRef.current) return;

        const ws = wsRef.current;
        const config = configRef.current;

        ws.send(
            JSON.stringify({
                a: "unsubscribe",
                v: [[config.exchange, config.code]],
                m: "full_snapquote",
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
export default function useFullSnapQuoteNew(symbol) {
  return notRecovered("useFullSnapQuoteNew");
}
