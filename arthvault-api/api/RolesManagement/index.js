const RolesManagement = require('express').Router();
const UserAuth = require('../Auth/UserAuth');
const AddInternalUser = require('./controller/AddInternalUser');
const GetExternalCustomers = require('./controller/GetExternalCustomers');
const GetInternalUsers = require('./controller/GetInternalUsers');


RolesManagement.get('/roles/internal', UserAuth, async (req, res) => {
    const account_code = req.account_code;
    const data = await GetInternalUsers(account_code);
    res.json(data);
});

RolesManagement.post('/roles/internal', UserAuth, async (req, res) => {
    const account_code = req.account_code;
    const { user } = req.body;
    const data = await AddInternalUser(account_code, user);
    res.json(data);
});

RolesManagement.get('/roles/external', UserAuth, async (req, res) => {
    const super_user_code = req.super_user_code;
    const customers = await GetExternalCustomers(super_user_code);
    res.json(customers);

});

exports.RolesManagement = RolesManagement;
