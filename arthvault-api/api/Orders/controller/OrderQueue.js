const moment = require("moment");
const { OrderQueue } = require("../../../connection/redis-bull");
const { GetOrderFromDb, UpdateOrderToDb, CancelOrderToDb, AddOrderToDb } = require("./dbutils");

/* [missing line] */
async function SetupOrderQueue(order_config){
  return new Promise(async(resolve,reject)=>{
    try{

      const order_key = await AddOrderToQueue(order_config);
  
      if(!order_key){
        return false;
      }
  
      const db = await AddOrderToDb({order_key,...order_config});
  
      if(db){
        resolve(true);
      }
      else{
        await OrderQueue.removeRepeatableByKey(order_key);
        resolve(false);
      }
  
    }
    catch(e){
      console.log(e.message);
      resolve(false);
    }
  });
}

function ModifyOrderQueue(order_config){
  return new Promise(async(resolve,reject)=>{
    try{
      const {order_id,order_info:config_order_info} = order_config;
      console.log('UPDATE JOB ===> ',order_id);

      const job_data = await GetOrderFromDb(order_id);

      if(!job_data || !job_data['order_key']){
        return false;
      }

      let {order_key:current_job_key,order_info} = job_data;

      order_info = JSON.parse(order_info);

      console.log(`REMOVING JOB ===> ${order_id}`);
      await OrderQueue.removeRepeatableByKey(current_job_key);

      let updated_order_info = {
        ...order_info,
        ...config_order_info
      }

      console.log(updated_order_info)

      const order_key = await AddOrderToQueue({...order_config,order_info:updated_order_info});
  
      if(!order_key){
        return false;
      }
      
      const db = await UpdateOrderToDb({order_key,...order_config,order_info:updated_order_info});

      if(db){
        resolve(true);
      }
      else{
        await OrderQueue.removeRepeatableByKey(order_key);
        resolve(false);
      }

    }
    catch(e){
      console.log(e.message);
      resolve(false);
    }
  });
}

function RemoveOrderQueue(order_id){
  return new Promise(async(resolve,reject)=>{
    try{
      console.log('REMOVE JOB ===> ',order_id);

      const job_data = await GetOrderFromDb(order_id);

      if(!job_data || !job_data['order_key']){
        resolve(false);
        return;
      }

      let {order_key:current_job_key} = job_data;
      await OrderQueue.removeRepeatableByKey(current_job_key);

      const db = await CancelOrderToDb(order_id);

      if(db){
        resolve(true);
      }
      else{
        resolve(false);
      }

    }
    catch(e){
      console.log(e.message);
      resolve(false);
    }
  });
}

async function AddOrderToQueue(order_config){
  try{
    const {order_id,order_type,order_info} = order_config;

    const {time_window,quantity} = order_info;
    console.log(order_id,order_type,time_window,quantity);

    const job = await OrderQueue.add(order_type,order_config,{
      repeat: {
        every: time_window*1000,
      },
      jobId: `${order_type}-${order_id}`,
      removeOnComplete: true,
      removeOnFail: true
    });

    const order_key = job.repeatJobKey;

    console.log(`STARTED JOB ===> ${order_id} ${quantity} ${time_window} ${order_key} ${GetCurrentTime()}`);

    return order_key;

  }
  catch(e){
    console.log(e.message)
    return false;
  }
}

function GetCurrentTime(){
  return moment().format('HH:mm:ss');
}

module.exports = { SetupOrderQueue, ModifyOrderQueue, RemoveOrderQueue };
