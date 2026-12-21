const UploadToAwsBucket = require('../../Common/UploadToAwsBucket');

async function UploadPan(filename) {
    return new Promise(async (resolve, reject) => {
        const downloadLink = await UploadToAwsBucket(filename);
        resolve(downloadLink)
    })
}


module.exports = UploadPan;
