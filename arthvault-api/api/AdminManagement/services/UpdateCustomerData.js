const brand = require("../../../config/brand");
const { ExecuteQuery } = require('../../../exports/ExecuteQuery');
const { AdvancedTitleCase } = require('../../../exports/Utils');
const SendEmail = require('../../Common/SendEmail');
const { VerticalActivation } = require('../../Templates/EmailTemplates/VerticalActivation');

const UpdateCustomerData = async (data) => {
    try {
        let updateQuery = `
            UPDATE swiftfolios_vertical_activation
            SET
                status = ?,
                activation_timestamp = 
                    CASE
                        WHEN ? = 'Deactivated' THEN NULL
                        ELSE CONVERT_TZ(NOW(), '+00:00', '+05:30')
                    END
            WHERE
                account_code = ? AND
                vertical = ?;
        `;

        const queryParams = [
            data.status,
            data.status,
            data.account_code,
            data.vertical
        ];

        const result = await ExecuteQuery(updateQuery, queryParams);

        if (data.status == 'active') {
            await SendEmail(data.email, `${brand.BRAND_NAME} ${AdvancedTitleCase(data.vertical)} Account Activated`, "", VerticalActivation(AdvancedTitleCase(data.vertical), data.name),[],brand.INTERNAL_BCC);
        }

        return result;
    } catch (error) {
        throw error;
    }
};

module.exports = { UpdateCustomerData };

