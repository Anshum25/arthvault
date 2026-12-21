const sqlEsc = require("../../../exports/SqlEscape");
const moment = require('moment');
const { conn } = require("../../../connection/index");
const { GetHolidays, nextWeekDate, nextMonthDate, nextQuarterDate } = require('./FindDate');

// Module-level holiday cache: ApplySmallcaseConfig fills it on first use (`if(!holidays.length)`).
let holidays = [];

async function ApplySmallcaseConfig(req, res, next) {
    const { clientId, pannumber, smallcase_id, purchase_date, frequency, portfolio, capital, modify } = req.body;
    const l_date = moment().format('YYYY-MM-DD')

    if(!holidays.length) {
        holidays = await GetHolidays(conn);
    }

    let n_date;
    switch (frequency) {
        case "Weekly":
            n_date = await nextWeekDate(4, holidays);
            break;
        case "Monthly":
            n_date = await nextMonthDate(4, holidays);
            break;
        case "Quaterly":
            n_date = await nextQuarterDate(4, holidays);
            break;
    }


    let sql = `INSERT INTO smallCase_orders VALUES (${sqlEsc(smallcase_id)},${sqlEsc(pannumber)},${sqlEsc(clientId)},${sqlEsc(portfolio)},${sqlEsc(frequency)},${sqlEsc(capital)},${sqlEsc(purchase_date)},${sqlEsc(l_date)},${sqlEsc(n_date)},'active')`
    
    if(modify) {
        sql = `UPDATE smallCase_orders SET rebalancing_frequency=${sqlEsc(frequency)},next_rebalance_date=${sqlEsc(n_date)},amount=${sqlEsc(capital)} WHERE smallcase_id=${sqlEsc(smallcase_id)} AND pan=${sqlEsc(pannumber)}`;
    }

    const inserts = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if (err) console.log(err)
            resolve(result)
        })
    })

    res.send({ success: true })
}

async function UnApplySmallcaseOrder(req, res, next) {
    const {smallcase_id,pan} = req.query;
    let sql = `UPDATE smallCase_orders SET status='cancelled' WHERE smallcase_id=${sqlEsc(smallcase_id)} AND pan=${sqlEsc(pan)}`
    const updates = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if (err) console.log(err)
            resolve(result)
        })
    })

    res.send({ success: true })
}

module.exports = { ApplySmallcaseConfig, UnApplySmallcaseOrder };
