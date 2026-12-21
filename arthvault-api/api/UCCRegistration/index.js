const UCCRegistration = require('express').Router();
const UserAuth = require('../Auth/UserAuth');
const { SubmitUCCRegistration, uploadToS3, downloadFromS3, createInitialS3File } = require('./controller/SubmitUCCRegistration');
const GetUserBasicData = require('./controller/GetUserBasicData');
const { 
    GetGenderOptions, 
    GetStateOptions, 
    GetCountryOptions, 
    GetOccupationOptions,
    GetRelationOfGaurdiantoMinorOptions,
    GetNomineeRelationOptions,
    GetMobileEmailDeclarationFlag 
} = require('./controller/GetOptionsForDropdown');
const { CheckKYCStatus, RegisterKYC } = require('./controller/UCCcontroller');

// Get user basic data for auto-fill
UCCRegistration.get('/ucc/user-data', UserAuth, async (req, res) => {
    try {
        const account_code = req.account_code; // From JWT token
        const data = await GetUserBasicData(account_code);
        res.json(data);
    } catch (error) {
        console.error('Get user data error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching user data',
            error: error.message
        });
    }
});

// Submit UCC Registration
UCCRegistration.post('/ucc/submit', UserAuth, async (req, res) => {
    try {
        const account_code = req.account_code; // From JWT token
        const registrationData = req.body;
        
        const data = await SubmitUCCRegistration(account_code, registrationData);
        console.log(data);
        res.json(data);
    } catch (error) {
        console.error('UCC Registration submission error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error during UCC registration submission',
            error: error.message
        });
    }
});

// KYC Status Check
UCCRegistration.post('/ucc/kyc-check', UserAuth, async (req, res) => {
    try {
        const account_code = req.account_code; // From JWT token
        const { pan_no } = req.body;
        
        const data = await CheckKYCStatus(account_code, pan_no);
        res.json(data);
    } catch (error) {
        console.error('KYC Status Check error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error during KYC status check',
            error: error.message
        });
    }
});

// Save partial UCC form data to S3 (called from frontend when user clicks Next on a step)
UCCRegistration.post('/ucc/save', UserAuth, async (req, res) => {
    try {
        const account_code = req.account_code;
        const data = req.body;

        const result = await uploadToS3(account_code, data);
        res.json(result);
    } catch (error) {
        console.error('Save UCC partial data error:', error);
        res.status(500).json({ success: false, message: 'Failed to save data', error: error.message });
    }
});

// Retrieve saved partial UCC form data from S3
UCCRegistration.get('/ucc/save', UserAuth, async (req, res) => {
    try {
        const account_code = req.account_code;
        let result = await downloadFromS3(account_code);

        // If no existing save, create an initialized save with user basic data so the file exists when the form opens
        if (!result || result.success === false) {
            console.log(`[UCCSaveRoute] No existing save for ${account_code}. Creating initial minimal save.`);

            // Create a minimal save file containing only saved_at and account_code
            const initResult = await createInitialS3File(account_code);
            if (initResult && initResult.success) {
                return res.json({ success: true, message: 'Initialized minimal save file', data: initResult.saved });
            } else {
                // Fallback: try to seed with user basic data if initial creation failed
                console.log('[UCCSaveRoute] createInitialS3File failed, attempting to seed with user data');
                const userDataResp = await GetUserBasicData(account_code);
                let seedData = {};
                if (userDataResp && userDataResp.success && userDataResp.data) {
                    seedData = userDataResp.data;
                }

                const seeded = await uploadToS3(account_code, seedData);
                if (seeded && seeded.success) {
                    return res.json({ success: true, message: 'Initialized save with user basic data', data: seeded.saved });
                }

                return res.json(result);
            }
        }

        return res.json(result);
    } catch (error) {
        console.error('Get saved UCC data error:', error);
        res.status(500).json({ success: false, message: 'Failed to get saved data', error: error.message });
    }
});

// KYC Fresh Registration
UCCRegistration.post('/ucc/kyc-register', UserAuth, async (req, res) => {
    try {
        const account_code = req.account_code; // From JWT token
        const registrationData = req.body;
        
        const data = await RegisterKYC(account_code, registrationData);
        res.json(data);
    } catch (error) {
        console.error('KYC Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error during KYC registration',
            error: error.message
        });
    }
});

// Get Gender Options
UCCRegistration.get('/ucc/options/gender', async (req, res) => {
    try {
        const data = await GetGenderOptions();
        res.json(data);
    } catch (error) {
        console.error('Get gender options error:', error);
        console.error('Full error stack:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Error fetching gender options',
            error: error.message,
            stack: error.stack
        });
    }
});

// Get Relation of Gaurdianto Minor Options
UCCRegistration.get('/ucc/options/relation', async (req, res) => {
    try {
        const data = await GetRelationOfGaurdiantoMinorOptions();
        res.json(data);
    } catch (error) {
        console.error('Get relation of gaurdianto minor options error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching relation of gaurdianto minor options',
            error: error.message
        });
    }
});
// Get Nominee Relation Options
UCCRegistration.get('/ucc/options/nominee-relation', async (req, res) => {
    try {
        const data = await GetNomineeRelationOptions();
        res.json(data);
    } catch (error) {
        console.error('Get nominee relation options error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching nominee relation options',
            error: error.message
        });
    }
});


// Get State Options
UCCRegistration.get('/ucc/options/state', async (req, res) => {
    try {
        const data = await GetStateOptions();
        res.json(data);
    } catch (error) {
        console.error('Get state options error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching state options',
            error: error.message
        });
    }
});

// Get Country Options
UCCRegistration.get('/ucc/options/country', async (req, res) => {
    try {
        const data = await GetCountryOptions();
        res.json(data);
    } catch (error) {
        console.error('Get country options error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching country options',
            error: error.message
        });
    }
});

// Get Occupation Options
UCCRegistration.get('/ucc/options/occupation', async (req, res) => {
    try {
        const data = await GetOccupationOptions();
        res.json(data);
    } catch (error) {
        console.error('Get occupation options error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching occupation options',
            error: error.message
        });
    }
});
// Get Mobile Email Declaration Flag
UCCRegistration.get('/ucc/options/mobile-email-declaration-flag', async (req, res) => {
    try {
        const data = await GetMobileEmailDeclarationFlag();
        res.json(data);
    } catch (error) {
        console.error('Get mobile email declaration flag error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching mobile email declaration flag',
            error: error.message
        });
    }
});

exports.UCCRegistration = UCCRegistration;
