const sqlEsc = require("../../../exports/SqlEscape");
const brand = require("../../../config/brand");
const fs = require('fs');
const { conn } = require('../../../connection/index');
const UploadToAwsBucket = require('../../Common/UploadToAwsBucket');


async function SaveKYCChanges(pan, token, data) {

    let filename = `${brand.BRAND_SLUG}-kyc-${token}.json`;
    const link = await uploadJSONFile(data, filename);
    const response = await SaveKYCFile(pan, link);
    return response;
}

async function SaveKYCFile(pan, link) {
    return new Promise((resolve, reject) => {
        const sql = `UPDATE customer_kyc SET kyc_file=${sqlEsc(link)} WHERE pan=${sqlEsc(pan)} AND status='Pending'`;
        conn.query(sql, (err, result) => {
            if (!err) {
                resolve(true);
            }
            else {
                resolve(false);
            }
        })
    });
}

const uploadJSONFile = async (data, filename) => {

    return new Promise((resolve, reject) => {

        const filepath = `Uploads/${filename}`;

        fs.writeFile(filepath, JSON.stringify(data), 'utf8', async function (err) {
            if (err) {
                console.log(err)
                console.log("An error occured while writing JSON Object to File.");
                resolve(false);
            }

            const downloadLink = await UploadToAwsBucket(filename);
            // fs.unlink(filepath, () => { });
            resolve(downloadLink);
        });
    })

};


module.exports = SaveKYCChanges;
