const sqlEsc = require("../../../exports/SqlEscape");
const { notRecovered } = require("../../../exports/NotRecovered");
const brand = require("../../../config/brand");
const fs = require("fs");
const moment = require("moment");
const { conn } = require("../../../connection/index");
const GenerateUserOrderID = require("../../ClientInfo/GenerateUserOrderID");
const GetStockConfig = require("../../Common/GetStockConfig");
const { ExecuteAPIRoute } = require("../../ClientInfo/TradingAPI/ExecuteAPIRoute");

function GetFileName(broker) {
    const now = moment();
    return `${broker}-${now.format('DDMMYYYY')}-${now.format('HHmmSS')}-${brand.BRAND_SLUG}.txt`;
}

async function ExecuteBulkOrder(account_code,data) { notRecovered("ExecuteBulkOrder"); }

async function GenerateTradeFile(data, filename, exchange) { notRecovered("GenerateTradeFile"); }

async function SaveTradeFile(account_code,file_url,data){
    return new Promise((resolve,reject)=>{
        const order_id_array = data.map((d)=>{
            return d['OrderID'];
        });
        const file_id = GenerateUserOrderID();
        const file_timestamp = moment().add(330, 'minutes').format('YYYY-MM-DD HH:mm:ss');

        const sql = `INSERT INTO managed_orders_files (account_code,file_id,file_timestamp,file_orders,file_url) VALUES (${sqlEsc(account_code)},${sqlEsc(file_id)},${sqlEsc(file_timestamp)},${sqlEsc(order_id_array)},${sqlEsc(file_url)})`;

        // console.log(order_id_array)

        conn.query(sql,(err,result)=>{
            if(!err){
                resolve(true);
            }
            else{
                resolve(false);
            }
        });


    });
}

async function GenerateAPIOrders(data){ notRecovered("GenerateAPIOrders"); }

async function AppendDataToTextFile(filepath, data) {
    return new Promise((resolve, reject) => {
        fs.writeFile(filepath, data, async (err) => {
            if (err) { resolve(false) };
            resolve(true);
        });
    })
}

async function UpdateOrderType(order){
    const { trade_order_id, order_type, limit_price } = order;
    return new Promise((resolve, reject) => {

        const sql = `UPDATE order_book SET orderType=${sqlEsc(order_type)}, limitPrice=${sqlEsc(limit_price)} WHERE tradeOrderID=${sqlEsc(trade_order_id)} AND Status='Pending'`;

        conn.query(sql, (err, result) => {
            if (!err) {
                resolve({error: false});
            }
            else {
                reject({error: true});
            }
        })

    });
}

async function UpdateOrder(order) {

    const { account_code, trading_code, broker, isin, symbol, side, trade_order_id } = order;

    return new Promise((resolve, reject) => {

        const sql = `UPDATE order_book SET ClientID=${sqlEsc(trading_code)},brokerCode=${sqlEsc(broker)},Status='Pending' WHERE accountCode=${sqlEsc(account_code)} AND isin=${sqlEsc(isin)} AND stockCode=${sqlEsc(symbol)} AND Side=${sqlEsc(side)} AND tradeOrderID=${sqlEsc(trade_order_id)} AND Status='Execute Pending'`;

        conn.query(sql, (err, result) => {
            if (!err) {
                resolve({
                    error: false
                })
            }
            else {
                reject({
                    error: true
                })
            }
        })

    });
}

async function UpdateOrderStatus(order_id,order_status){
    return new Promise((resolve, reject) => {

        const sql = `UPDATE order_book SET Status=${sqlEsc(order_status)} WHERE tradeOrderID=${sqlEsc(order_id)} AND Status='Pending'`;

        conn.query(sql, (err, result) => {
            if (!err) {
                resolve(false);
            }
            else {
                reject(true);
            }
        })

    });
}

async function GenerateOrder(data){
    return new Promise(async (resolve,reject)=>{

        const {AccountCode,Symbol,OrderID,Quantity,Side,OrderType,LimitPrice} = data;
        const config = await GetStockConfig(Symbol);

        const {error=true,stock=false} = config;

        if(!config || error || !stock){
            resolve(false);
            return;
        }

        console.log(LimitPrice)

        const {code:token,exchange:segment} = stock;

        const choice_segment = GetChoiceSegment(segment)

        const order_config = {
            SegmentId: choice_segment,
            Token: token,
            OrderType: OrderType === 'M' ? 'RL_MKT' : 'RL_LIMIT',
            BS: Side === 'B' ? 1 : 2,
            Qty: parseInt(Quantity),
            DisclosedQty: parseInt(Quantity),
            Price: OrderType === 'M' ? 0 : parseInt(parseFloat(LimitPrice)*100),
            TriggerPrice: 0,
            Validity: 1,
            ProductType: "D",
            IsEdisReq: true,
            ClientOrderNo: parseInt(OrderID)
        }

        console.log(order_config)

        const response = await ExecuteAPIRoute(AccountCode,{
            method: 'POST',
            route: 'NewOrder',
            auth: true,
            body: order_config,
            params: {}
        },true);

        const {Status,Response} = response;

        console.log(Status,Response)

        if(Status === 'Success'){
            resolve(Response);
            return;
        }
        else{
            resolve(false);
            return;
        }

    });
}

function GetChoiceSegment(exchange_id){
    if(exchange_id === 1){
        return 1;
    }
    else if(exchange_id === 4){
        return 5;
    }
    else if(exchange_id === 6){
        return 3;
    }
}

module.exports = ExecuteBulkOrder;
