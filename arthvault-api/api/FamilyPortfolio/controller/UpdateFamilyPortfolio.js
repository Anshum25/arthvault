const sqlEsc = require("../../../exports/SqlEscape");
const queryAsync = require("../../Common/QueryAsync")


const UpdateFamilyPortfolio = async (super_user_code, portfolio_id, portfolio_name) => {

    const result = await CheckExistingPortfolio(super_user_code, portfolio_name)

    if (!result) {
        const query = `UPDATE family_portfolios SET portfolio_name=${sqlEsc(portfolio_name)} WHERE portfolio_id=${sqlEsc(portfolio_id)} `;

        try {
            await queryAsync(query);
            return {
                error: false
            };
        }
        catch (err) {
            return {
                error: true
            };
        }
    }
    else {
        return {
            error: true,
            exists: true
        }
    }
}

const CheckExistingPortfolio = async (super_user_code, portfolio_name) => {

    return new Promise(async (resolve, reject) => {
        const query = `SELECT * FROM family_portfolios WHERE portfolio_name=${sqlEsc(portfolio_name)} AND portfolio_owner=${sqlEsc(super_user_code)} AND portfolio_status='active'`;

        try {
            const result = await queryAsync(query);
            if (result.length === 0) resolve(false);
            else resolve(true);
        }
        catch (err) {
            resolve(false);
        }
    });
}

module.exports = UpdateFamilyPortfolio;
