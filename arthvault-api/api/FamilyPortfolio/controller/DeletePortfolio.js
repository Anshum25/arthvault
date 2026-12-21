const sqlEsc = require("../../../exports/SqlEscape");
const queryAsync = require("../../Common/QueryAsync")


const DeletePortfolio = async (portfolio_id) => {

    const delete_customers = await DeletePortfolioCustomers(portfolio_id);

    if (!delete_customers) {
        return {
            error: true
        }
    }

    const query = `UPDATE family_portfolios SET portfolio_status = 'deactive' WHERE portfolio_id=${sqlEsc(portfolio_id)}`;

    try {
        await queryAsync(query);
        return {
            error: false
        };
    }
    catch (err) {
        return { error: true };
    }
}


async function DeletePortfolioCustomers(portfolio_id) {
    return new Promise((resolve, reject) => {
        const query = `UPDATE customer_family_portfolios SET portfolio_customer_status = 'deactive' WHERE portfolio_id=${sqlEsc(portfolio_id)}`;
        try {
            const result = queryAsync(query);
            if (!result) {
                resolve(false);
            }
            else {
                resolve(true);
            }
        }
        catch (err) {
            resolve(false)
        }
    });
}


module.exports = DeletePortfolio;
