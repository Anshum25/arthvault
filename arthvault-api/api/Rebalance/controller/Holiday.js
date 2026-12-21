const sqlEsc = require("../../../exports/SqlEscape");
const { notRecovered } = require("../../../exports/NotRecovered");
const moment = require('moment');
const { conn } = require("../../../connection/index");

// [lines missing] 34 lines lost here (imports, module-level state such as the `holidays` list, and
// probably this file's module.exports; no file in the codebase currently requires Holiday.js).

// nextQuarterDate assigns `last_date` without declaring it (an implicit global in the surviving code);
// declared here so the module also works in strict mode.
let last_date;

async function SmallCaseSIP(conn)
{ notRecovered("SmallCaseSIP"); }

// [lines missing] 79 lines lost here.

async function IsEnoughFunds(pan,client_id,stocks)
{
    let total_trade_value = 0;
    const cash_entry = stocks.find((s)=> s.stockCode === "CASH");
    if(cash_entry)
    {
        let cash_percentage = parseFloat(cash_entry.targetWeight);
        stocks.map((s,indx)=>{
            if(s.stockCode !== "CASH")
            {
                total_trade_value += (s.trade * s.currentPrice);
            }
        });
        let portfolio_percentage = 100 - cash_percentage;
        let min_cash_required = (cash_percentage * total_trade_value) / portfolio_percentage;
        const cash_position = await GetCashPosition(pan,client_id)
        console.log(cash_position)
        console.log(total_trade_value,min_cash_required)
        if((cash_position - total_trade_value) > min_cash_required)
        {
            return true;
        }
        else
        {
            return false;
        }
       
    }
    else
    {
        return false;
    }
   
}

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Uses axios and a REQUEST_BASE_URL constant whose definition was lost (no other backend file defines it),
   so the URL of this cash-position call cannot be restored without guessing. Its result feeds IsEnoughFunds.
   async function GetCashPosition(pan,client_id)
   {
       return new Promise((resolve,reject)=>{
           axios.get(`${REQUEST_BASE_URL}/backoffice/cashPos/${pan}/${client_id}`)
               .then(res => {
                   resolve(res.data)
           })
       })
   }
*/
async function GetCashPosition(pan,client_id) { notRecovered("GetCashPosition"); }

async function SaveOrderExecution(data)
{
    return new Promise((resolve,reject)=>{
        const execution_sql = `INSERT INTO smallCase_executions (smallcase_id,pan,client_id,portfolio_name,user_order_id,execution_date,status) VALUES (${sqlEsc(data['smallcase_id'])},${sqlEsc(data['pan'])},${sqlEsc(data['client_id'])},${sqlEsc(data['portfolio_name'])},${sqlEsc(data['user_order_id'])},${sqlEsc(data['execution_date'])},${sqlEsc(data['status'])})`;

        conn.query(execution_sql,(err,result)=>{
            if(!err)
            {
                resolve(true);     
            }
            else
            {
                resolve(false)
            }
        });
    })
}

async function UpdateSmallCase(pan,client_id,portfolio_name,smallcase_id,last_rebalance_date,next_rebalance_date)
{
    return new Promise((resolve,reject)=>{
        const update_sql = `UPDATE smallCase_orders SET last_rebalance_date = ${sqlEsc(last_rebalance_date)},next_rebalance_date = ${sqlEsc(next_rebalance_date)} WHERE pan=${sqlEsc(pan)} AND client_id = ${sqlEsc(client_id)} AND portfolio_name = ${sqlEsc(portfolio_name)} AND smallcase_id = ${sqlEsc(smallcase_id)}`;

        conn.query(update_sql,(err,result)=>{
            if(!err)
            {
                resolve(true);     
            }
            else
            {
                resolve(false)
            }
        });
    })
}

async function GetNextRebalanceDate(frequency)
{
    let n_date;
    switch (frequency) {
        case "Weekly":
            n_date = nextWeekDate(4);
            break;
        case "Monthly":
            n_date = nextMonthDate(4);
            break;
        case "Quaterly":
            n_date = nextQuarterDate(4);
            break;
    }

    return n_date;
}

async function GetHolidays(conn)
{
    return new Promise((resolve,reject)=>{
        const holidays_sql = `SELECT * FROM master_exchange_holiday_list`;

        conn.query(holidays_sql,(err,result)=>{
            if(!err)
            {
                let holidays = [];
                result.forEach((row,indx)=>{
                    holidays.push(moment(row['Date']).format('YYYY-MM-DD'));
                });

                // console.log(holidays);
                resolve(holidays)
            }
            else
            {
                resolve(false)
            }
        })
    })
   
}

function nextWeekDate(dayNo) {
    const today = moment().isoWeekday();
    let nextDate;
    if(today < dayNo) {
        nextDate = moment().isoWeekday(dayNo).format('YYYY-MM-DD')
    } else {
        nextDate = moment().add(1, 'week').isoWeekday(dayNo).format('YYYY-MM-DD')
    }

    return isHoliday(nextDate);
}

function nextMonthDate(dayNo) {
    const today = moment();
    let nextDate;
    let last_date = moment().endOf('month').isoWeekday(dayNo)

    if(today.format('YYYY-MM') < last_date.format('YYYY-MM')) {
        last_date = last_date.add(-1, 'week')
    }

    if(today.format('D') < last_date.format('D')) {
        nextDate = last_date.format('YYYY-MM-DD')
    } else {
        last_date = moment().add(1, 'month').endOf('month').isoWeekday(dayNo)
        if(today.add(1, 'month').format('YYYY-MM') < last_date.format('YYYY-MM')) {
            last_date = last_date.add(-1, 'week')
        }
        nextDate = last_date.format('YYYY-MM-DD');
    }

    return isHoliday(nextDate);
}

function nextQuarterDate(dayNo) {
    const today = moment()
    last_date = moment().endOf('quarter').isoWeekday(dayNo)
    let nextDate;

    if(today.format('YYYY-MM') < last_date.format('YYYY-MM')) {
        last_date = last_date.add(-1, 'week')
    }

    if(today.format('YYYY-MM-DD') < last_date.format('YYYY-MM-DD')) {
        nextDate = last_date.format('YYYY-MM-DD')
    } else {
        last_date = moment().add(1, 'quarter').endOf('quarter').isoWeekday(dayNo)
        if(today.add(1, 'quarter').format('YYYY-MM') < last_date.format('YYYY-MM')) {
            last_date = last_date.add(-1, 'week')
        }
        nextDate =  last_date.format('YYYY-MM-DD')
    }

    return isHoliday(nextDate);
}

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Reads a module-level `holidays` list whose declaration and loading code were lost (most likely filled
   via GetHolidays(conn) in the lost SmallCaseSIP body). Running with an empty list would ignore exchange
   holidays and produce wrong rebalance dates, so it is stubbed.
   function isHoliday(date)
   {
       date = moment(date).format('YYYY-MM-DD');
       while(holidays.includes(date) || moment(date).isoWeekday() == 6 || moment(date).isoWeekday() == 7)
       {
           date = moment(date).subtract(1,'day').format('YYYY-MM-DD');
       }
       return date;
   }
*/
function isHoliday(date) { notRecovered("isHoliday"); }
