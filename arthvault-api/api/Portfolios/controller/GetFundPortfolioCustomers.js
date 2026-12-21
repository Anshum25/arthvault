const { conn } = require('../../../connection/index');
const { encrypt } = require('../../Common/Crypt');

const titleCase = (string) => {
    if (!string) return ''
    return string.toLowerCase().replace(/\b\w/g, s => s.toUpperCase());
}

async function GetFundPortfolioCustomers(account_code) {
    return new Promise((resolve, reject) => {
        const sql = `
    SELECT 
        sva.account_code,
        sa.name,
        CASE 
            WHEN sa.user_role = 'BRC' THEN 'Broking Customer'
            WHEN sa.user_role = 'MAC' THEN 'Managed Account Customer'
        END AS customer_type
    FROM swiftfolios_vertical_activation sva
    INNER JOIN swiftfolios_accounts sa 
        ON sva.account_code = sa.account_code
    WHERE sva.status = 'active'
      AND sva.vertical = 'mutual_funds'
      AND sa.user_role IN ('BRC', 'MAC')
      AND sa.status = 'Activated';
  `;

        conn.query(sql, (err, result) => {
            if (err) {
                resolve({
                    error: true
                });
            }
            else {

                let customers = JSON.parse(JSON.stringify(result));
                customers = customers.map((customer)=>{
                    return {
                        ...customer,
                        name: titleCase(customer.name),
                        customer_token: encrypt(customer.account_code)
                    }
                });
                resolve({
                    error: false,
                    customers: JSON.parse(JSON.stringify(customers))
                })
            }
        });

    });
}

module.exports = GetFundPortfolioCustomers;
