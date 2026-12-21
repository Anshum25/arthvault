const { ExecuteQuery } = require('../../../exports/ExecuteQuery');

const UserData = async () => {
    return new Promise(async (resolve, reject) => {
        const getQuery = `
 SELECT * FROM user_accounts ORDER BY input_timestamp DESC;
`;
        try {
            const Data = await ExecuteQuery(getQuery);
            resolve(Data)
        } catch (error) {
            reject(error);
        }
    });
};
module.exports = { UserData }

