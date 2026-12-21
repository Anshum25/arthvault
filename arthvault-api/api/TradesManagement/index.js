const brand = require("../../config/brand");
const TradesManagement = require('express').Router();
const fs = require('fs');
const moment = require('moment');
const multer = require("multer");
const { decrypt } = require('../Common/Crypt');
const ExecuteTrades = require('./controller/ExecuteTrades');
const GetBrokerTrades = require('./controller/GetBrokerTrades');
const OpsKeyAuth = require('../Auth/OpsKeyAuth');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {

        const directory = `./api/uploads/`

        if (!fs.existsSync(directory)) {
            fs.mkdirSync(directory, { recursive: true })
        }

        cb(null, directory);
    },
    filename: function (req, file, cb) {
        const unique = moment().valueOf();
        cb(null, `${brand.BRAND_SLUG}-trades-${unique}.xlsx`);
    },
});

const upload = multer({ storage: storage });

TradesManagement.get('/trades/broker', async (req, res) => {
    const token = req.query.token;
    const broker = decrypt(token);
    if (!broker) {
        return res.json({
            error: true
        });
    }
    else {
        const data = await GetBrokerTrades(broker);
        res.json(data);
    }
});

TradesManagement.post('/trades/upload', OpsKeyAuth, upload.single('trade_file'), async (req, res) => {

    const file = req.file;
    if (!file) {
        return res.status(400).json({ error: true, message: "trade_file is required" });
    }
    const filename = file.filename;
    const filepath = file.path;

    const data = await ExecuteTrades(filepath);
    fs.unlink(filepath, () => { });
    res.json(data)
})

exports.TradesManagement = TradesManagement;
