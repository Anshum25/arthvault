const { ExecuteQuery } = require("../../../exports/ExecuteQuery");

const mfCache = {};

const GetIsin = async (isin, scheme_code, unique_code) => {
    try {
        const cacheKey = `${isin}_${scheme_code}_${unique_code}`;

        if (mfCache[cacheKey]) {
            return mfCache[cacheKey];
        }


        // SELECT *
        //     FROM master_bse
        //         WHERE ISIN = ? AND Scheme_Code = ? AND Unique_No = ?

        const selectDataQuery = `
  SELECT
    ISIN                           AS ISIN,
    SCHEME_CODE                    AS Scheme_Code,
    UNIQUE_SR_NO                   AS Unique_No,
    SCHEME_TYPE                    AS Scheme_Type,
    PLAN_TYPE                    AS Scheme_Plan,
    SCHEME_NAME                    AS Scheme_Name
  FROM mf_master_product
  WHERE ISIN         = ?
    AND SCHEME_CODE  = ?
    AND UNIQUE_SR_NO = ?
`;

        const queryParams = [isin, scheme_code, unique_code];
        const result = await ExecuteQuery(selectDataQuery, queryParams);
        mfCache[cacheKey] = result[0];
        return result[0];
    } catch (error) {
        throw error;
    }
};

const resetMFCacheDaily = () => {
    Object.keys(mfCache).forEach(cacheKey => {
        delete mfCache[cacheKey];
    });
};

setInterval(resetMFCacheDaily, 10000);

module.exports = { GetIsin };

