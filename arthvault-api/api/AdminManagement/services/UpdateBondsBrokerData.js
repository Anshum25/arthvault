const sqlEsc = require("../../../exports/SqlEscape");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");

const UpdateBondsBrokerData = async (data) => {
    // console.log(data);
    if(!data.broker_id){
        const currentTimeStamp = Math.floor(Date.now() / 1000); 
        const broker_id = String(currentTimeStamp).slice(0, 10);
        const {broker_name,mobile,email,password} = data;
        const status = "Active"

        const insertQuery = `INSERT INTO bonds_broker_config(broker_id, broker_name, mobile, email, password, status) VALUES (?, ?, ?, ?, ?, ?)`;

        await ExecuteQuery(insertQuery,[broker_id,broker_name,mobile,email,password,status])
        
    }
    else{
        const {broker_id,broker_name,mobile,email,password,status} = data;
        const updateQuery = `
                UPDATE bonds_broker_config
                SET broker_name = ${sqlEsc(broker_name)}, mobile = ${sqlEsc(mobile)}, email = ${sqlEsc(email)}, password = ${sqlEsc(password)}, status = ${sqlEsc(status)}
                WHERE broker_id = ${sqlEsc(broker_id)};
            `;

            // console.log(updateQuery);
        await ExecuteQuery(updateQuery);
    }
}

module.exports = {UpdateBondsBrokerData};
