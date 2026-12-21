const SchemePortfolio = require('express').Router();
const UserAuth = require('../Auth/UserAuth');
const GetSchemePortfolio = require('./controller/GetSchemePortfolio');

/* get scheme portfolios */
SchemePortfolio.get('/scheme', UserAuth, async (req, res) => {
  const { super_user_code, user_role_type, account_code } = req;
  let user_code = user_role_type === 'BROKER' ? super_user_code : account_code;

  const data = await GetSchemePortfolio(user_code);
  res.json(data);
});

exports.SchemePortfolio = SchemePortfolio;


