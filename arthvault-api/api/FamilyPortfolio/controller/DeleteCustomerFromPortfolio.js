const sqlEsc = require("../../../exports/SqlEscape");
const queryAsync = require("../../Common/QueryAsync");

const DeleteCustomerFromPortfolio = async (portfolio_id, portfolio_customer) => {
    
    const query = `UPDATE customer_family_portfolios SET portfolio_customer_status = 'deactive' WHERE portfolio_id=${sqlEsc(portfolio_id)} AND portfolio_customer=${sqlEsc(portfolio_customer)}`;

    try {
        const result = await queryAsync(query);
        if (!result) {
            return { error: true }
        }
        return { error: false }
    }
    catch (err) {
        return {
            error: true
        }
    }
}

module.exports=DeleteCustomerFromPortfolio;
