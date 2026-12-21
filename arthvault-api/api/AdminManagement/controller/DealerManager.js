const { GetDealer } = require("../services/GetDealer");
const { InsertOrUpdateDealer } = require("../services/InsertOrUpdateDealer");
const { GetDealerAccountCode } = require("../services/GetDealerAccountCode");




const GetDealerController = async (req, res, next) => {
    try {
        const data = await GetDealer();
        return res.json({ error: false, message: `Data successufully Get`, data: data });
    } catch (error) {
        return res.status(500).json({ error: true, message: error });
    }
}

const generateAccountCode = async (role, code) => {
    let roleCode;
    let isUnique = false;
    const roles = await GetDealerAccountCode();
    if (code && code.startsWith(role)) {
        return code;
    }
    do {
        roleCode = `${role}${Math.floor(1000000 + Math.random() * 9000000)}`;
        isUnique = !roles.includes(roleCode);
    } while (!isUnique);

    return roleCode;
};

const DealerController = async (req, res, next) => {
    try {
        const data = req.body;
        let message;
        data.account_code = await generateAccountCode('DLR', data.account_code);
        console.log(data);
        message = await InsertOrUpdateDealer(data);

        res.json({ error: false, message });
    } catch (error) {
        res.status(500).json({ error: true, message: 'Failed to insert or update dealer' });
    }
};


module.exports = { GetDealerController, DealerController };


