const sqlEsc = require("../../../exports/SqlEscape");
const GenerateID = require("../../Common/GenerateID")
const queryAsync = require("../../Common/QueryAsync")


const AddFamilyPortfolio = async (super_user_code, portfolio_name) => {
    const portfolio_status = 'active';
    const portfolio_id = GenerateID(10);

    const result = await CheckExistingPortfolio(super_user_code, portfolio_name);

    if (!result) {
        const query = `INSERT INTO family_portfolios VALUES (${sqlEsc(portfolio_id)},${sqlEsc(super_user_code)},${sqlEsc(portfolio_name)},${sqlEsc(portfolio_status)}, null)`;

        try {
            await queryAsync(query);
            return {
                error: false,
                portfolio_id: portfolio_id
            };
        }
        catch (err) {
            return {
                error: true
            }
        }
    }
    else {
        return {
            error: true,
            portfolio_exists: true
        };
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

module.exports = AddFamilyPortfolio;
