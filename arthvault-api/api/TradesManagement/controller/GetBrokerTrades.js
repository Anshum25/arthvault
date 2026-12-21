const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");
const moment = require("moment");
const findLatestClose = require("../../Common/findLatestClose");
const GetScripDetails = require("../../Common/GetScripDetails");
async function GetBrokerTrades(broker) {
    const broker_config = await GetBrokerConfig(broker);
    if (!broker_config) return { error: true }

    const trades = await GetBrokerTradesArray(broker);
    return {
        error: false,
        data: {
            broker_config,
            trades
        }
    }
}

async function GetBrokerConfig(broker) {

    if(broker === 'ALL'){
        return {
            "broker" : "ALL"
        }
    }

    return new Promise((resolve, reject) => {
        const sql = `SELECT * FROM broker_contact WHERE broker=${sqlEsc(broker)}`;
        conn.query(sql, (err, result) => {
            if (err || result.length === 0) {
                resolve(false);
            }
            else {
                resolve(JSON.parse(JSON.stringify(result[0])));
            }
        });
    });
}

async function GetBrokerTradesArray(broker) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT T1.*,T2.pan,T2.name FROM order_book AS T1 INNER JOIN swiftfolios_accounts AS T2 ON T1.accountCode=T2.account_code WHERE T1.Date>=${sqlEsc(moment().format('YYYY-MM-DD'))} AND (T1.Status='Pending' OR T1.Status='Complete') ${broker == 'ALL' ? '' : `AND T1.brokerCode=${sqlEsc(broker)}`}`;
        conn.query(sql, async (err, result) => {
            if (err) {
                resolve([]);
            }
            else {
                result = await AddStockClose(result);
                result = await GetStockScrip(result);
                resolve(JSON.parse(JSON.stringify(result)));
            }
        });
    })
}

async function AddStockClose(data) {
    return new Promise(async (resolve, reject) => {
        const isin_array = data.map((d) => {
            return d.isin;
        });

        const { close, stockCode, exchange } = await findLatestClose(isin_array, conn);

        stockCode.map(async (s, index) => {
            data[index]['exchange'] = exchange[index];
            data[index]['close'] = close[index];
        });

        resolve(data);
    })
}

async function GetStockScrip(data) {

    return new Promise((resolve, reject) => {
        const promises = data.map(async (d) => {
            const scrip = await GetScripDetails(d['stockCode']);
            return scrip;
        });

        Promise.all(promises).then((prom) => {
            prom.map((p, index) => {
                if (!p.error) {
                    const stock = p.stock;
                    data[index]['series'] = stock['series'];
                    data[index]['instrument_token'] = stock['instrument_token'];
                    data[index]['symbol'] = stock['symbol'];
                }
            });
            resolve(data)

        });

    })


}

module.exports = GetBrokerTrades;
