const { ExecuteQuery } = require("../../../exports/ExecuteQuery");

const GetBenchmarkList = async () => {
    try {
        const query = `SELECT * FROM mf_master_benchmark_list`;

        const data = await ExecuteQuery(query);
        return data;
    } catch (error) {
        throw error;
    }
};

module.exports = { GetBenchmarkList };

