const {
    S3Client,
    PutObjectCommand,
    GetObjectCommand,
} = require('@aws-sdk/client-s3');
const moment = require('moment');
const { nseInvestPost } = require('../../NSEAccount/services/GetNSEClientAccounData');

const s3Client = new S3Client({
    region: process.env.AWS_REGION,
    bucket: process.env.AWS_BUCKET_NAME,
    credentials:
        process.env.AWS_ACCESS_KEY && process.env.AWS_SECRET_KEY
            ? {
                  accessKeyId: process.env.AWS_ACCESS_KEY,
                  secretAccessKey: process.env.AWS_SECRET_KEY,
              }
            : undefined,
});

/**
 * MAIN FUNCTION: Submit UCC Registration
 */
async function SubmitUCCRegistration(account_code, registrationData) {
    try {
        const dataToStore = {
            account_code,
            submitted_at: moment().format('YYYY-MM-DD HH:mm:ss'),
            status: 'Pending',
            form_data: registrationData,
        };

        console.log('📋 UCC Registration Payload:');
        console.log(JSON.stringify(registrationData, null, 2));
        console.log('=====================================');
        console.log('Payload Size:', JSON.stringify(registrationData).length, 'characters');

        if (registrationData?.reg_details?.[0]) {
            console.log('Number of fields in reg_details[0]:', Object.keys(registrationData.reg_details[0]).length);
        }

        // Submit to NSE
        const nseResult = await submitToNSE(registrationData);

        // Save submission log to S3
        await uploadToS3(account_code, {
            last_submitted_at: dataToStore.submitted_at,
            nse_response: nseResult,
            registrationData,
        });

        return {
            success: nseResult?.success || false,
            message: nseResult?.success
                ? 'UCC registration submitted successfully'
                : 'Failed to submit UCC registration',
            data: {
                status: dataToStore.status,
                submitted_at: dataToStore.submitted_at,
                nse_status: nseResult?.success ? 'Submitted' : 'Failed',
                s3_file: `${account_code}.txt`,
            },
        };
    } catch (error) {
        console.error('❌ SubmitUCCRegistration error:', error);
        return {
            success: false,
            message: 'Internal server error during UCC registration submission',
            error: error.message,
        };
    }
}

/**
 * Save partial/step data to S3 file named <account_code>.txt
 * Auto-merges with previous saved data.
 */
async function uploadToS3(account_code, stepData) {
    try {
        const bucket = process.env.AWS_BUCKET_NAME;
        if (!bucket) throw new Error('AWS_BUCKET_NAME not configured');

    // Determine prefix: prefer STOCKS-specific path, then generic path, else default to 'registrations'
    const prefix = (process.env.AWS_BUCKET_FILE_PATH_MUTUALFUNDS).toString().trim().replace(/^\/+|\/+$/g, '');
    const key = prefix ? `${prefix}/${account_code}.txt` : `${account_code}.txt`;

        // Fetch existing progress
        let existing = {};
        const existingFile = await downloadFromS3(account_code);
        if (existingFile.success) existing = existingFile.data?.data || {};

        // Merge existing with new step data
        const mergedData = { ...existing, ...stepData };

        const payload = {
            saved_at: moment().format('YYYY-MM-DD HH:mm:ss'),
            account_code,
            data: mergedData,
        };

        const cmd = new PutObjectCommand({
            Bucket: bucket,
            Key: key,
            Body: JSON.stringify(payload, null, 2),
            ContentType: 'application/json',
            ServerSideEncryption: 'AES256',
            ACL: 'public-read',
        });

        await s3Client.send(cmd);

        const s3Url = `https://${bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
        console.log(`✅ S3 save successful: s3://${bucket}/${key}`);
        console.log(`🔗 HTTP URL: ${s3Url}`);
        return { success: true, location: `s3://${bucket}/${key}`, url: s3Url, saved: payload };
    } catch (error) {
        console.error('❌ S3 upload error:', error);
        return { success: false, message: error.message };
    }
}

/**
 * Download saved progress from S3
 */
async function downloadFromS3(account_code) {
    try {
        const bucket = process.env.AWS_BUCKET_NAME;
    const prefix = (process.env.AWS_BUCKET_FILE_PATH_MUTUALFUNDS).toString().trim().replace(/^\/+|\/+$/g, '');
    const key = prefix ? `${prefix}/${account_code}.txt` : `${account_code}.txt`;

    const cmd = new GetObjectCommand({ Bucket: bucket, Key: key });
        const res = await s3Client.send(cmd);

        // Convert stream → string
        const body = await streamToString(res.Body);
        const parsed = JSON.parse(body);
        console.log(`✅ S3 download successful: s3://${bucket}/${key}`);

        return { success: true, data: parsed, location: `s3://${bucket}/${key}` };
    } catch (error) {
        if (error.name === 'NoSuchKey') {
           // console.log(`No existing registration progress for ${account_code} at s3://${bucket}/${key}`);
            return { success: false, notFound: true };
        }
        console.error('❌ S3 download error:', error);
        return { success: false, message: error.message };
    }
}

/**
 * Create an initial minimal S3 save file containing only saved_at and account_code
 */
async function createInitialS3File(account_code) {
    try {
        const bucket = process.env.AWS_BUCKET_NAME;
        if (!bucket) throw new Error('AWS_BUCKET_NAME not configured');

        const prefix = (process.env.AWS_BUCKET_FILE_PATH_STOCKS || process.env.AWS_BUCKET_FILE_PATH || 'registrations').toString().trim().replace(/^\/+|\/+$/g, '');
        const key = prefix ? `${prefix}/${account_code}.txt` : `${account_code}.txt`;

        const payload = {
            saved_at: moment().format('YYYY-MM-DD HH:mm:ss'),
            account_code
        };

        const cmd = new PutObjectCommand({
            Bucket: bucket,
            Key: key,
            Body: JSON.stringify(payload, null, 2),
            ContentType: 'application/json',
            ServerSideEncryption: 'AES256',
            ACL: 'private'
        });

        await s3Client.send(cmd);

        const s3Url = `https://${bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
        console.log(`✅ Initial S3 file created: s3://${bucket}/${key}`);
        return { success: true, location: `s3://${bucket}/${key}`, url: s3Url, saved: payload };
    } catch (error) {
        console.error('❌ createInitialS3File error:', error);
        return { success: false, message: error.message };
    }
}

/**
 * Convert Node.js stream to string
 */
function streamToString(stream) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        stream.on('data', (chunk) => chunks.push(chunk));
        stream.on('error', reject);
        stream.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    });
}

/**
 * Call NSE UCC Registration API
 */
async function submitToNSE(registrationData) {
    try {
        console.log('=== 📡 Submitting UCC Registration to NSE ===');
        // NSE submission is switched off in the original code. Re-enable by restoring:
        // const res = await nseInvestPost('/nsemfdesk/api/v2/ucc/registration', registrationData);
        // console.log('✅ NSE Response:', res);
        // return { success: true, data: res };
        return { success: false, error: 'NSE UCC submission is disabled' };
    } catch (error) {
        console.error('❌ NSE submission failed:', error.message);
        return { success: false, error: error.message };
    }
}

module.exports = {
    SubmitUCCRegistration,
    uploadToS3,
    downloadFromS3,
    createInitialS3File
};

