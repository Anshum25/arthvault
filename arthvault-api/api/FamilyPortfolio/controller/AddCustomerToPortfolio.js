const sqlEsc = require("../../../exports/SqlEscape");
const queryAsync = require("../../Common/QueryAsync");

const AddCustomerToPortfolio = async (portfolio_id, portfolio_customer) => {

    const existing_customer = await ExistingCustomer(portfolio_id, portfolio_customer);

    if (existing_customer) {
        return {
            error: true,
            exists: true
        }
    }

    const query = `INSERT INTO customer_family_portfolios (portfolio_id,portfolio_customer,portfolio_customer_status) VALUES (${sqlEsc(portfolio_id)},${sqlEsc(portfolio_customer)},'active')`;

    try {
        const result = await queryAsync(query);
        if (!result) {
            return {
                error: true
            }
        }

        return {
            error: false
        }

    }
    catch (err) {
        return {
            error: true
        }
    }
}

const ExistingCustomer = async (portfolio_id, portfolio_customer) => {
    return new Promise(async (resolve, reject) => {
        const query = `SELECT portfolio_customer FROM customer_family_portfolios WHERE portfolio_id=${sqlEsc(portfolio_id)} AND portfolio_customer=${sqlEsc(portfolio_customer)} AND portfolio_customer_status='active'`;

        try {
            const result = await queryAsync(query);
            if (result.length > 0) { resolve(true) }
            else{
                resolve(false);
            }
        }
        catch (err) {
            resolve(false);
        }
    })
}

module.exports = AddCustomerToPortfolio;
