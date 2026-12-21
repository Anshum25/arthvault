const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require("../../connection/index");
const moment = require("moment");
const { BROKERAGE_PERCENTAGE } = require("../../exports/Constants");

async function GetSuperUserStats(account_code) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT YEAR(Date) AS year, MONTH(Date) AS month,COUNT(*) AS transactions, SUM(IF(Side='Buy',Net,0)) AS buy_amount,SUM(IF(Side='Sell',Net,0)) AS sell_amount, SUM(Brokerage) AS brokerage FROM order_book WHERE intermediaryCode=${sqlEsc(account_code)} AND Status='Complete' GROUP BY YEAR(Date), MONTH(Date) ORDER BY YEAR(Date), MONTH(Date);`;

        conn.query(sql, async (err, result) => {
            if (err || result.length === 0) {
                resolve({
                    error: false,
                    data: []
                });
            }
            else {

                const data = await GenerateStatsArray(JSON.parse(JSON.stringify(result)));
                resolve({
                    error: false,
                    data: data
                });
            }
        });

    });

}

async function GenerateStatsArray(data) {
    return new Promise((resolve, reject) => {
        if (!data || data.length === 0) resolve([]);

        try {
            let stats_array = [];
            const start_year = parseInt(data[0]['year']);
            const start_month = parseInt(data[0]['month']);


            let start_time = moment({ year: start_year, month: start_month - 1, day: 1 });
            let current_time = moment().endOf('month');

            while (start_time < current_time) {


                const year = start_time.year();
                const month = start_time.month() + 1;

                let brokerage = 0;
                let transactions = 0;
                let buy_amount = 0;
                let sell_amount = 0;
                const index = data.findIndex((d) => { return d['year'] === year && d['month'] === month });
                if (index !== -1) {
                    brokerage = parseFloat(data[index]['brokerage'])*(BROKERAGE_PERCENTAGE/100);
                    transactions = data[index]['transactions'];
                    buy_amount = data[index]['buy_amount'];
                    sell_amount = data[index]['sell_amount'];
                }

                stats_array.push({ year, month, date_string: `${start_time.format('MMM-YYYY')}`, transactions, buy_amount: parseFloat(buy_amount).toFixed(2), sell_amount: parseFloat(sell_amount).toFixed(2), brokerage: parseFloat(brokerage).toFixed(2) });

                start_time = start_time.add(1, 'month');
            }


            resolve(stats_array);


        }
        catch (e) {
            resolve([]);
        }
    });

}

// Importers of this file were lost in recovery: support both the default and the named ({ ... }) import style.
module.exports = GetSuperUserStats;
module.exports.GetSuperUserStats = GetSuperUserStats;
