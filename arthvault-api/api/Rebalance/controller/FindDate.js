const moment = require('moment');

// nextQuarterDate assigns `last_date` without declaring it (an implicit global in the surviving code);
// declared here so the module also works in strict mode.
let last_date;

async function GetHolidays(conn)
{
    let results = await new Promise((resolve,reject)=>{
        const holidays_sql = `SELECT * FROM master_exchange_holiday_list`;

        conn.query(holidays_sql,(err,result)=>{
            if(!err)
            {
                let holidays = [];
                result.forEach((row,indx)=>{
                    holidays.push(moment(row['Date']).format('YYYY-MM-DD'));
                });

                resolve(holidays)
            }
            else
            {
                resolve(false)
            }
        })
    })
    return results;
}

function nextWeekDate(dayNo, holidays) {
    const today = moment().isoWeekday();
    let nextDate;
    if(today < dayNo) {
        nextDate = moment().isoWeekday(dayNo).format('YYYY-MM-DD')
    } else {
        nextDate = moment().add(1, 'week').isoWeekday(dayNo).format('YYYY-MM-DD')
    }

    return isHoliday(nextDate, holidays);
}

function nextMonthDate(dayNo, holidays) {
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

    return isHoliday(nextDate, holidays);
}

function nextQuarterDate(dayNo, holidays) {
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

    return isHoliday(nextDate, holidays);
}

async function isHoliday(date, holidays)
{
    date = moment(date).format('YYYY-MM-DD');
    while(holidays.includes(date) || moment(date).isoWeekday() == 6 || moment(date).isoWeekday() == 7)
    {
        date = moment(date).subtract(1,'day').format('YYYY-MM-DD');
    }
    return date;
}

module.exports = { GetHolidays, nextWeekDate, nextMonthDate, nextQuarterDate, isHoliday };
