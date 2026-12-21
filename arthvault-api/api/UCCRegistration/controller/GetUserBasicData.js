const { conn } = require("../../../connection/index");

async function GetUserBasicData(account_code) {
    try {
        // Step 1: Fetch account data using account_code
        const accountData = await fetchAccountData(account_code);

        if (!accountData) {
            return {
                success: false,
                message: 'Account data not found',
                notFound: true
            };
        }

        // Step 2: Fetch user data using PAN (if available)
        let userData = null;
        if (accountData.pan) {
            userData = await fetchUserDataByPAN(accountData.pan);
        }

        console.log("Account Data:", accountData);
        console.log("User Data (from PAN):", userData);

        const mobileValue = accountData.mobile ? String(accountData.mobile) : '';

        // Step 3: Parse address JSON if it exists
        let addressData = {
            address_1: '',
            address_2: '',
            address_3: '',
            city: '',
            state: '',
            pincode: '',
            country: 'India'
        };

        if (userData?.address && userData.address !== 'null') {
            try {
                const parsedAddress = JSON.parse(userData.address);
                addressData = {
                    address_1: parsedAddress.address_line_1 || '',
                    address_2: parsedAddress.address_line_2 || '',
                    address_3: parsedAddress.address_line_3 || '',
                    city: parsedAddress.city || '',
                    state: parsedAddress.state || '',
                    pincode: parsedAddress.pincode || '',
                    country: parsedAddress.country || 'India'
                };
                console.log('Parsed address data:', addressData);
            } catch (error) {
                console.error('Error parsing address JSON in backend:', error);
                // Fallback to original address string in address_1
                addressData.address_1 = userData.address;
            }
        }

        // Step 4: Combine all data into one response
        const responseData = {
            client_code: account_code,
            primary_holder_first_name: accountData.name || '',
            primary_holder_middle_name: '',
            primary_holder_last_name: '',
            primary_holder_pan: accountData.pan || '',
            mobile: mobileValue,
            email: accountData.email || '',
            address_1: addressData.address_1,
            address_2: addressData.address_2,
            address_3: addressData.address_3,
            city: addressData.city,
            state: addressData.state,
            pincode: addressData.pincode,
            country: addressData.country
        };

        return {
            success: true,
            data: responseData
        };

    } catch (error) {
        console.error('GetUserBasicData error:', error);
        return {
            success: false,
            message: 'Error fetching user basic data',
            error: error.message
        };
    }
}

// ==================== Helper Functions ====================

function fetchAccountData(account_code) {
    return new Promise((resolve, reject) => {
        const sql = `
            SELECT 
                name,
                pan,
                email,
                mobile
            FROM swiftfolios_accounts 
            WHERE account_code = ?
        `;
        
        conn.query(sql, [account_code], (err, result) => {
            if (err) {
                console.error('Fetch account data error:', err);
                reject(err);
            } else {
                resolve(result.length > 0 ? result[0] : null);
            }
        });
    });
}

function fetchUserDataByPAN(pan) {
    return new Promise((resolve, reject) => {
        const sql = `
            SELECT 
                address
            FROM user_accounts 
            WHERE pan = ?
        `;
        
        conn.query(sql, [pan], (err, result) => {
            if (err) {
                console.error('Fetch user data by PAN error:', err);
                reject(err);
            } else {
                resolve(result.length > 0 ? result[0] : null);
            }
        });
    });
}

module.exports = GetUserBasicData;
