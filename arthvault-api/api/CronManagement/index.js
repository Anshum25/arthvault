const CronManagement = require('express').Router();
const HoldingsCron = require('./controller/HoldingsCron');
const ReportsCron = require('./controller/ReportsCron');
const OpsKeyAuth = require('../Auth/OpsKeyAuth');

CronManagement.get('/crons/reports', OpsKeyAuth, async (req, res) => {
    const data = await ReportsCron();
    res.json(data);
});

CronManagement.get('/crons/holdings', OpsKeyAuth, async (req, res) => {
    const data = await HoldingsCron();
    res.json(data);
});

exports.CronManagement = CronManagement;
