const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require("../../connection/index");
const moment = require("moment");

function getIndexData(req,res){
    let symbol = req.params.symbol;

    conn.query(`SELECT * FROM IndexData_NSE_BSE_Minute WHERE SYMBOL=${sqlEsc(symbol)} 
            AND DATE(TIMESTAMP) = (SELECT DATE(T1.TRADE_DATE) AS TRADE_DATE FROM 
            (SELECT MAX(T2.TIMESTAMP) AS TRADE_DATE FROM IndexData_NSE_BSE_Minute T2) T1)`,(error,result)=>{
        if(!error && result.length > 0)
        {
            // console.log(result);
            result = result.filter((row,indx)=>{
                return indx % 5 === 0
            });

            // console.log(result);
            
            res.send({
                symbol : symbol,
                count : result.length,
                chartdata : result
            });
        }
    })    
}

function getIndexMinuteData(req,res){
    const symbol = req.query.symbol;
    const candletype = req.query.candletype;
    const duration = req.query.data_duration;
    const unixtime = req.query.starttime;

    let starttime = moment.unix(unixtime).add('330','minutes').clone().unix();

    let data,dbquery;

    if(candletype == 3)
    {
        dbquery = `SELECT Date,Open,High,Low,Close,Volume FROM IndexData_NSE_BSE WHERE Date > FROM_UNIXTIME(${starttime}) AND Symbol=${sqlEsc(symbol)}`
    }
    else
    {
        dbquery = `SELECT TIMESTAMP,OPEN,HIGH,LOW,CLOSE,VOLUME FROM IndexData_NSE_BSE_Minute WHERE TIMESTAMP > FROM_UNIXTIME(${starttime}) AND Symbol=${sqlEsc(symbol)}`
    }

    // console.log(dbquery)
    

    conn.query(dbquery,(err,result)=>{
        if(!err)
        {
            let apiArray = result.map(obj => Object.values(obj));
            // console.log('API LENGTH ',apiArray.length);
            if(candletype == 1)
            {
                data = apiArray.filter((ap,indx)=>{
                    return moment(ap[0]).minutes() % duration === 0
                });

                // console.log(data.length)
            }
            else if(candletype == 2)
            {
                data = apiArray.filter((ap,indx)=>{
                    return moment(ap[0]).minutes() % 60 === 0
                });
            }
            else
            {
                data = apiArray
            }
            res.json({
                candles : data
            })
        }
    })

    
}

module.exports = { getIndexData, getIndexMinuteData };
