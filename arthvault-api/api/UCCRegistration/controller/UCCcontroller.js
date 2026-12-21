const { nseInvestPost } = require('../../NSEAccount/services/GetNSEClientAccounData');

// KYC Status Check Controller
const CheckKYCStatus = async (account_code, pan_no) => {
    try {
    
        const data = await nseInvestPost(
            '/nsemfdesk/api/v2/utility/KYC_CHECK',
            {
                pan_no: pan_no
            }
        );

        console.log( data);

        return {
            success: true,
            message: 'KYC status retrieved successfully',
            data: data
        };

    } catch (error) {
        console.error('KYC Status Check Error:', error);

        // Handle different error scenarios
        if (error.response) {
            // API responded with error status
            return {
                success: false,
                message: 'KYC status check failed',
                error: error.response.data || error.message,
                status: error.response.status
            };
        } else if (error.request) {
            // Request was made but no response received
            return {
                success: false,
                message: 'No response from KYC service',
                error: 'Network error or service unavailable'
            };
        } else {
            // Something else happened
            return {
                success: false,
                message: 'KYC status check failed',
                error: error.message
            };
        }
    }
};
const RegisterKYC = async (account_code, registrationData) => {
    try {
        const data = await nseInvestPost(
            '/nsemfdesk/api/v1/EKYC/EKYCREG',
            {
                amcCode: 'EDL',
                panNo: registrationData.panNo,
                mobileNo: registrationData.mobileNo,
                invEmail: registrationData.invEmail
            }
        );

        console.log('KYC Registration Response:', data);

        return {
            success: true,
            message: 'KYC registration initiated successfully',
            data: data
        };

    } catch (error) {
        console.error('KYC Registration Error:', error);

        // Handle different error scenarios
        if (error.response) {
            // API responded with error status
            return {
                success: false,
                message: 'KYC registration failed',
                error: error.response.data || error.message,
                status: error.response.status
            };
        } else if (error.request) {
            // Request was made but no response received
            return {
                success: false,
                message: 'No response from KYC registration service',
                error: 'Network error or service unavailable'
            };
        } else {
            // Something else happened
            return {
                success: false,
                message: 'KYC registration failed',
                error: error.message
            };
        }
    }
};

module.exports = {
    CheckKYCStatus,
    RegisterKYC
};