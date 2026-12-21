const axios = require('axios');

async function HoldingsCron() {

    console.log('--- HOLDINGS CRON ---');
    return new Promise((resolve, reject) => {

        const { HOLDINGS_API_URL, HOLDINGS_API_USERNAME, HOLDINGS_API_PASSWORD } = process.env;
        if (!HOLDINGS_API_URL || !HOLDINGS_API_USERNAME || !HOLDINGS_API_PASSWORD) {
            console.log('HOLDINGS CRON skipped: HOLDINGS_API_* not configured');
            return resolve({ error: true, message: 'Holdings API not configured' });
        }

        let data = {
            'UserName': HOLDINGS_API_USERNAME,
            'Password': HOLDINGS_API_PASSWORD,
            'Grant_type': 'password'
        };

        let config = {
            method: 'post',
            url: `${HOLDINGS_API_URL.replace(/\/$/, '')}/api/token`,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            data: data
        };

        axios.request(config)
            .then((response) => {
                console.log(JSON.stringify(response.data));
                resolve({ error: false, data: response.data })
            })
            .catch((error) => {
                resolve({ error: true, message: error })
            });


    });

}

module.exports = HoldingsCron; 
