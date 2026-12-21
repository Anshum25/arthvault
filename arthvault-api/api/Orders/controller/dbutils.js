const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");

async function GetOrderFromDb(order_id){
  return new Promise((resolve,reject)=>{
    const sql = `SELECT T1.*,T2.accountCode AS account_code,T2.stockCode AS symbol, T2.Side AS side,T2.Quantity AS quantity,T2.limitPrice AS limit_price FROM order_config AS T1
    INNER JOIN order_book AS T2 ON T1.order_id = T2.tradeOrderID
    WHERE T1.order_id=${sqlEsc(order_id)}`;
    conn.query(sql,(err,result)=>{
      if(err || result.length == 0){
        resolve(false);
      }
      else{
        const row = JSON.parse(JSON.stringify(result));
        resolve(row[0]);
      }
    });
  });
}

async function UpdateOrderToDb(order_config){
  return new Promise((resolve,reject)=>{
    const {order_key,order_id,order_type,order_info} = order_config;
    const sql = `UPDATE order_config SET order_key=${sqlEsc(order_key)},order_type=${sqlEsc(order_type)},order_info=${sqlEsc(JSON.stringify(order_info))} WHERE order_id=${sqlEsc(order_id)}`;

    console.log(sql)

    conn.query(sql,(err,result)=>{
      if(err){
        resolve(false);
      }
      else{
        resolve(true);
      }
    });
  });
}

async function CancelOrderToDb(order_id){
  return new Promise((resolve,reject)=>{
    
    const sql = `UPDATE order_book SET Status='Cancelled' WHERE tradeOrderID=${sqlEsc(order_id)}`;

    conn.query(sql,(err,result)=>{
      if(err){
        resolve(false);
      }
      else{
        resolve(true);
      }
    });
  });
}
/* [missing line] */
/* [missing line] */
async function AddOrderToDb(order_config){
  return new Promise((resolve,reject)=>{
    const {order_key,order_id,api_order_id,order_type,order_info} = order_config;

    const sql = `INSERT INTO order_config (order_id,api_order_id,order_key,order_type,order_info) VALUES (${sqlEsc(order_id)},${api_order_id},${sqlEsc(order_key)},${sqlEsc(order_type)},${sqlEsc(JSON.stringify(order_info))})`;

    conn.query(sql,(err,result)=>{
      if(err){
        resolve(false);
      }
      else{
        resolve(true);
      }
    });
  });
}

module.exports = { GetOrderFromDb, UpdateOrderToDb, CancelOrderToDb, AddOrderToDb };
