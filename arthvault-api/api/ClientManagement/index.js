const ClientManagement = require('express').Router();
const UserAuth = require('../Auth/UserAuth');
const AddKYCCustomer = require('./controller/AddKYCCustomer');
const GetCustomers = require('./controller/GetCustomers');
const GetKYCCustomer = require('./controller/GetKYCCustomer');

ClientManagement.get('/client/getkyc', UserAuth, async (req, res) => {
    const super_user_code = req.super_user_code;
    const data = await GetKYCCustomer(super_user_code);
    res.json(data);
});

ClientManagement.post('/client/addkyc', UserAuth, async (req, res) => {
    const super_user_code = req.super_user_code;
    const { pannumber } = req.body;

    const data = await AddKYCCustomer(super_user_code, pannumber)

    res.json(data)
});

ClientManagement.get('/client/get-customers', UserAuth, async (req, res) => {
    const super_user_code = req.super_user_code;
    const data = await GetCustomers(super_user_code);
    res.json(data);
});

exports.ClientManagement = ClientManagement;


