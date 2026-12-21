const { notRecovered } = require("../../../exports/NotRecovered");
const { RemoveOrderQueue } = require("./OrderQueue");

async function CancelOrder(req, res, next) {
    const {order_id} = req.body;
    const data = await CancelOrderDB(order_id);

    res.json({
        error: !data
    });
}

async function CancelOrderDB(order_id){
    // cancel the order using api
    // remove the order processing queue if it is an algo order
    // update the database

    return new Promise(async (resolve,reject)=>{

        // cancel the order using api

        const api_order_id = await CancelOrderAPI(order_id);

        if(!api_order_id){
            resolve(false);
            return;
        }

        let process = true;

        // remove the order processing queue
        process = await RemoveOrderQueue(order_id);

        if(!process){
            resolve(false);
            return;
        }

        resolve(true);

    });

}

async function CancelOrderAPI(order_id){ notRecovered("CancelOrderAPI"); }

module.exports = CancelOrder;
