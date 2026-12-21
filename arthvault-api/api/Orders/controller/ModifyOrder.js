const sqlEsc = require("../../../exports/SqlEscape");
const { notRecovered } = require("../../../exports/NotRecovered");
const { conn } = require("../../../connection/index");
const { ModifyOrderQueue } = require("./OrderQueue");

/* [missing line] */
/* [missing line] */
async function ModifyOrder(req, res, next) {
    const {order_id,order_type,limit_price,algo_config} = req.body;

    console.log(order_id,order_type,limit_price,algo_config)

    const data = await ModifyOrderDB(order_id,order_type,limit_price,algo_config);

    res.json({
        error: !data
    });
}

async function ModifyOrderDB(order_id,order_type,limit_price,algo_config){


    // update the order using api
    // modify the order processing queue if it is an algo order
    // update the database


    return new Promise(async (resolve,reject)=>{

        // update the order using api
        const api_order_id = await ModifyOrderAPI(order_id,order_type,limit_price);

        if(!api_order_id){
            resolve(false);
            return;
        }

        let process = true;

        // modify the order processing queue if it is an algo order

        if(order_type === 'MARKET'){
            process = await ModifyOrderQueue({
                order_id: order_id,
                order_type: order_type,
                order_info: {
                    time_window: 5,
                }
            });
            process = await UpdateMarketOrder(order_id);
        }

        if(order_type === 'LIMIT'){
            process = await ModifyOrderQueue({
                order_id: order_id,
                order_type: order_type,
                order_info: {
                    time_window: 5,
                }
            });
            process = await UpdateLimitPrice(order_id,limit_price);
        }

        if(order_type === 'SWIFTALGO'){
            const {time_window=10,data_points=5} = algo_config;
            process = await ModifyOrderQueue({
                order_id: order_id,
                order_type: order_type,
                order_info: {
                    time_window: time_window,
                    data_points: data_points
                }
            });
        }

        if(!process){
            resolve(false);
            return;
        }

        resolve(true);

    });
}

async function ModifyOrderAPI(order_id,order_type,limit_price){ notRecovered("ModifyOrderAPI"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function UpdateMarketOrder(order_id){
    return new Promise((resolve,reject)=>{
        const sql = `UPDATE order_book SET order_type='MARKET', limitPrice='0' WHERE tradeOrderID=${sqlEsc(order_id)}`;
        conn.query(sql,(err,result)=>{
          if(!err){
            resolve(true);
          }
          else{
            resolve(false);
          }
        });
    })
}

async function UpdateLimitPrice(order_id,limit_price){
    return new Promise((resolve,reject)=>{
        const sql = `UPDATE order_book SET limitPrice=${sqlEsc(limit_price)} WHERE tradeOrderID=${sqlEsc(order_id)}`;
        conn.query(sql,(err,result)=>{
          if(!err){
            resolve(true);
          }
          else{
            resolve(false);
          }
        });
    })
}

module.exports = ModifyOrder;
