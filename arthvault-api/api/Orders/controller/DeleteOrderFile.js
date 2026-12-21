const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");

async function DeleteOrderFile(file_id) {
    return new Promise((resolve, reject) => {

      const file_sql = `SELECT file_orders FROM managed_orders_files WHERE file_id=${sqlEsc(file_id)}`;
      conn.query(file_sql, (err, result) => {
        if (!err) {
          const file_result = JSON.parse(JSON.stringify(result));
          if(file_result && Array.isArray(file_result) && file_result?.length > 0){
            const file_orders = file_result[0]?.file_orders?.split(',');

            const sql = `UPDATE order_book SET Status='Cancelled' WHERE tradeOrderID IN (${file_orders.map(sqlEsc).join(',')}) AND Status='Pending'`;
            
            conn.query(sql, (err, fresult) => {
                if (!err) {
                  resolve(true);
                } else {
                  resolve(false);
                }
              });

          }
          resolve(true);
        } else {
          resolve(false);
        }
      });


    });
}

module.exports = DeleteOrderFile;
