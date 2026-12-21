const GetMACustomers = require("../../Portfolios/controller/GetMACustomers");
const GetSwiftAccount = require('../../ClientInfo/GetSwiftAccount');
const GetCashPosition = require("../../ClientInfo/GetCashPosition");
const GetUserPortfolio = require("../../ClientInfo/GetUserPortfolio");
const GetPortfolio = require("../../Portfolios/controller/Portfolio");

async function GetSmallCaseCustomers(req, res) {
    const { super_user_code, user_role_type, account_code } = req;

    let customers = [];

    if (user_role_type === 'BROKER') {
        let broker_customers = await GetMACustomers(super_user_code);
        if (broker_customers.error) {
            res.json({
                error: true
            });
        }
        else {
            customers = broker_customers.customers;
        }
    }
    else if (user_role_type === 'CUSTOMER') {
        const customer_info = await GetSwiftAccount(account_code);
        if (customer_info.error) {
            res.json({
                error: true
            });
        }
        else {
            customers = [customer_info.data];
        }
    }
    else {
        customers = [];
    }

    const customers_cash = await GetCustomerCash(customers);

    res.json({ customers: customers_cash });
}

async function GetCustomerCash(customers) {

    let data = [];
    const promises = customers.map(async (c, index) => {

        let obj = { ...c, portfolios: [], portfolios_config: [] };

        const cash = await GetCashPosition(c.account_code);
        const portfolio = await GetUserPortfolio(c.account_code);
        if (!cash.error) { obj = { ...obj, ...cash } }
        if (!portfolio.error) {

            let portfolios = portfolio.portfolio;

            if(portfolios.length === 0){
                portfolios.push('');
            }

            const promises = portfolios.map(async (p, index) => {
                const data = await GetPortfolio(p, c.account_code);
                obj['portfolios'] = [...obj['portfolios'], p];
                obj['portfolios_config'] = [...obj['portfolios_config'], { portfolio: p, ...data.sum }];

            });

            await Promise.all(promises);

        }

        data.push(obj)

    });

    await Promise.all(promises);
    return data;

}

module.exports = GetSmallCaseCustomers;
