const axios = require('axios');
const STOCKS_EXECUTION_URL = process.env.STOCKS_EXECUTION_URL;

async function ClientHoldings(client_id, token) {

    var config = {
        method: 'get',
        url: `${STOCKS_EXECUTION_URL}/holdings?client_id=${client_id}`,
        headers: {
            'Authorization': `Bearer ${token}`
        }
    };

    return new Promise((resolve, reject) => {
        axios(config)
            .then(response => {
                resolve({
                    data: response.data.data.holdings,
                    error: false
                })
            })
            .catch(err => {
                resolve({ error: true })
            })
    }
    )
}

async function ClientFunds(client_id, token) {

    var config = {
        method: 'get',
        url: `${STOCKS_EXECUTION_URL}/funds/view?client_id=${client_id}&type=all`,
        headers: {
            'Authorization': `Bearer ${token}`
        }
    };

    return new Promise((resolve, reject) => {
        axios(config)
            .then(response => {
                resolve({
                    data: response.data.data,
                    error: false
                })
            })
            .catch(err => {
                resolve({ error: true })
            })
    }
    )
}

async function ClientOBPending(client_id, token) {

    var config = {
        method: 'get',
        url: `${STOCKS_EXECUTION_URL}/orders?type=pending&client_id=${client_id}`,
        headers: {
            'Authorization': `Bearer ${token}`
        }
    };

    return new Promise((resolve, reject) => {
        axios(config)
            .then(response => {
                resolve({
                    data: response.data.data.orders,
                    error: false
                })
            })
            .catch(err => {
                resolve({ error: true })
            })
    }
    )
}

async function ClientOBCompleted(client_id, token) {

    var config = {
        method: 'get',
        url: `${STOCKS_EXECUTION_URL}/orders?type=completed&client_id=${client_id}`,
        headers: {
            'Authorization': `Bearer ${token}`
        }
    };

    return new Promise((resolve, reject) => {
        axios(config)
            .then(response => {
                resolve({
                    data: response.data.data.orders,
                    error: false
                })
            })
            .catch(err => {
                resolve({ error: true })
            })
    }
    )
}

async function ClientTrades(client_id, token) {

    var config = {
        method: 'get',
        url: `${STOCKS_EXECUTION_URL}/trades?client_id=${client_id}`,
        headers: {
            'Authorization': `Bearer ${token}`
        }
    };

    return new Promise((resolve, reject) => {
        axios(config)
            .then(response => {
                resolve({
                    data: response.data.data.trades,
                    error: false
                })
            })
            .catch(err => {
                resolve({ error: true })
            })
    }
    )
}

async function ClientLivePosition(client_id, token) {

    var config = {
        method: 'get',
        url: `${STOCKS_EXECUTION_URL}/positions?type=live&client_id=${client_id}`,
        headers: {
            'Authorization': `Bearer ${token}`
        }
    };

    return new Promise((resolve, reject) => {
        axios(config)
            .then(response => {
                resolve({
                    data: response.data.data,
                    error: false
                })
            })
            .catch(err => {
                resolve({ error: true })
            })
    }
    )
}

async function ClientHistoricalPosition(client_id, token) {

    var config = {
        method: 'get',
        url: `${STOCKS_EXECUTION_URL}/positions?type=historical&client_id=${client_id}`,
        headers: {
            'Authorization': `Bearer ${token}`
        }
    };

    return new Promise((resolve, reject) => {
        axios(config)
            .then(response => {
                resolve({
                    data: response.data.data,
                    error: false
                })
            })
            .catch(err => {
                resolve({ error: true })
            })
    }
    )
}

async function ClientOrderHistory(client_id, token, omsid) {

    var config = {
        method: 'get',
        url: `${STOCKS_EXECUTION_URL}/order/${omsid}/history?&client_id=${client_id}`,
        headers: {
            'Authorization': `Bearer ${token}`
        }
    };

    return new Promise((resolve, reject) => {
        axios(config)
            .then(response => {
                resolve({
                    data: response.data.data,
                    error: false
                })
            })
            .catch(err => {
                resolve({ error: true })
            })
    }
    )
}

module.exports = {
    ClientHoldings,
    ClientFunds,
    ClientOBPending,
    ClientOBCompleted,
    ClientTrades,
    ClientLivePosition,
    ClientHistoricalPosition,
    ClientOrderHistory,
};
