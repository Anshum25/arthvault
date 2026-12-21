const sqlEsc = require("../../../exports/SqlEscape");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");

const BrokerLoginController = async (email, password) => {

    try {
        const query = `SELECT * FROM bonds_broker_config WHERE password=${sqlEsc(password)} AND email = ${sqlEsc(email)} AND status = "Active"`;
        const data = await ExecuteQuery(query);

        return data;


    } catch (error) {
        return [];
    }



}

module.exports = { BrokerLoginController }
