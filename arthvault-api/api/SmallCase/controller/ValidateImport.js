const { notRecovered } = require("../../../exports/NotRecovered");
const { conn } = require("../../../connection/index");
const { FindStockName } = require("../../Common/FindStockName");
/* [missing line] */
async function ValidateImport(req, res, next){

    const data = req.body;

    let newData = [];
    newData.push({StockCode: 'CASH', StockName: 'Cash', PortfolioWeight: data[0].PortfolioWeight, isin: 'CASH', dateCreated: new Date() });

    newData = await checkStockCode(conn, data, newData);

    newData = await FindStockName(conn, newData);

    res.send({ portfolio: newData });    
}
/* [missing line] */
/* [missing line] */
async function checkStockCode(conn, data, newData){ notRecovered("checkStockCode"); }
