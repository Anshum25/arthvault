const { conn } = require("../../../connection/index");

// Helper function to promisify conn.query
function executeQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
        conn.query(sql, params, (err, result) => {
            if (err) {
                reject(err);
            } else {
                resolve(result);
            }
        });
    });
}

async function GetGenderOptions() {
    try {
 
        
        // Query the mf_master_static_gender table
        const genderQuery = `
            SELECT 
                code as value,
                description as label
            FROM mf_master_static_gender 
        `;
        
       
        const genderOptions = await executeQuery(genderQuery);
        
        return {
            success: true,
            data: genderOptions,
            message: 'Gender options fetched successfully'
        };
        
    } catch (error) {
        console.error('❌ Error fetching gender options:', error);
        throw new Error(`Failed to fetch gender options: ${error.message}`);
    }
}

async function GetStateOptions() {
    try {
        
        // Query the mf_master_static_state table
        const stateQuery = `
            SELECT 
                state_code as value,
                state_name as label
            FROM mf_master_static_state 
            ORDER BY state_name
        `;
        
        
        
        const stateOptions = await executeQuery(stateQuery);
        
        return {
            success: true,
            data: stateOptions,
            message: 'State options fetched successfully'
        };
        
    } catch (error) {
        console.error('❌ Error fetching state options:', error);
        throw new Error(`Failed to fetch state options: ${error.message}`);
    }
}

async function GetCountryOptions() {
    try {
        
        // Query the mf_master_static_country table
        const countryQuery = `
            SELECT 
                code as value,
                country_name as label
            FROM mf_master_static_country 
            ORDER BY country_name
        `;
        
        
        const countryOptions = await executeQuery(countryQuery);
        
        return {
            success: true,
            data: countryOptions,
            message: 'Country options fetched successfully'
        };
        
    } catch (error) {
        console.error('❌ Error fetching country options:', error);
        throw new Error(`Failed to fetch country options: ${error.message}`);
    }
}
async function GetRelationOfGaurdiantoMinorOptions() {
    try {        
        // Query the mf_master_static_relation table
        const relationQuery = `
            SELECT 
                code as value,
                value as label
            FROM mf_master_static_nominationrelation where applicable='Nominee & Guardian Relationship'
        `;
        
        
        const relationOptions = await executeQuery(relationQuery);
        console.log('Relation options fetched:', relationOptions);
        
        return {
            success: true,
            data: relationOptions,
            message: 'Relation options fetched successfully'
        };
        
    } catch (error) {
        console.error('❌ Error fetching relation options:', error);
        throw new Error(`Failed to fetch relation options: ${error.message}`);
    }
    
}
async function GetNomineeRelationOptions() {
    try {        
        // Query the mf_master_static_relation table
        const relationQuery = `
            SELECT 
                code as value,
                value as label
            FROM mf_master_static_nominationrelation
        `;
        
        
        const relationOptions = await executeQuery(relationQuery);
        console.log('Relation options fetched:', relationOptions);
        
        return {
            success: true,
            data: relationOptions,
            message: 'Relation options fetched successfully'
        };
        
    } catch (error) {
        console.error('❌ Error fetching relation options:', error);
        throw new Error(`Failed to fetch relation options: ${error.message}`);
    }
    
}
async function GetOccupationOptions() {
    try {        
        // Query the mf_master_static_occupation table
        const occupationQuery = `
            SELECT 
                code as value,
                occupation as label
            FROM mf_master_static_occupation 
        `;
        
        
        
        const occupationOptions = await executeQuery(occupationQuery);
        
        
        return {
            success: true,
            data: occupationOptions,
            message: 'Occupation options fetched successfully'
        };
        
    } catch (error) {
        console.error('❌ Error fetching occupation options:', error);
        throw new Error(`Failed to fetch occupation options: ${error.message}`);
    }
}
async function GetMobileEmailDeclarationFlag() {
    try {        
        // Query the mf_master_static_occupation table
        const query = `
            SELECT 
                code as value,
                details as label
            FROM mf_master_static_mobileemaildeclarationflag 
        `;
        
        
        
        const result = await executeQuery(query);
        console.log('Mobile/Email declaration flag fetched:', result);
        
        
        return {
            success: true,
            data: result,
            message: 'Mobile/Email declaration flag fetched successfully'
        };
        
    } catch (error) {
        console.error('❌ Error fetching mobile/email declaration flag:', error);
        throw new Error(`Failed to fetch mobile/email declaration flag: ${error.message}`);
    }
    
}
module.exports = {
    GetGenderOptions,
    GetStateOptions,
    GetCountryOptions,
    GetOccupationOptions,
    GetRelationOfGaurdiantoMinorOptions,
    GetNomineeRelationOptions,
    GetMobileEmailDeclarationFlag
};
