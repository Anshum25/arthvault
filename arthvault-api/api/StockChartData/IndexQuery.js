const sqlEsc = require("../../exports/SqlEscape");
// `query` was an implicit global in the original source; declared here so the module runs in strict tooling.
let query;

function getIndexMinuteQuery(options)
{
    let code = options.code;
    let starttime = options.starttime;

    // console.log(code,starttime);

    return new Promise((resolve,reject)=>{
        query = `SELECT TIMESTAMP,OPEN,HIGH,LOW,CLOSE,VOLUME FROM IndexData_NSE_BSE_Minute WHERE TIMESTAMP > FROM_UNIXTIME(${starttime}) AND Symbol=${sqlEsc(code)}`
        resolve({
            query : query
        });
    });

}

function getIndexQuery(options)
{
    let code = options.code;

    return new Promise((resolve,reject)=>{
        query = `SELECT Date,Open,High,Low,Close,Volume FROM IndexData_NSE_BSE WHERE Symbol=${sqlEsc(code)}`
        resolve({
            query : query
        });
    });
}

module.exports = {getIndexMinuteQuery,getIndexQuery}
