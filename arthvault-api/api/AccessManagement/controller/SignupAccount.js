const brand = require("../../../config/brand");
const fs = require("fs");
const path = require("path");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");
const { TitleCase } = require("../../../exports/Utils");
const SendEmail = require("../../Common/SendEmail");
const UploadToAwsBucket = require("../../Common/UploadToAwsBucket");
const { CustomerRegistrationEmail } = require("../../Templates/EmailTemplates/CustomerRegistrationEmail");

async function SignupAccount(data){

  const {pan,email,mobile,name,address,aadhaar,pan_image, aadhaar_image, bank_image} = data;

  try {
    // const pan_image_url = await UploadFile(pan_image);
    // const aadhaar_image_url = await UploadFile(aadhaar_image);
    // const bank_image_url = await UploadFile(bank_image);

    const pan_image_url = null;
    const aadhaar_image_url = null;
    const bank_image_url = null;

    await InsertUserData(pan,email,mobile,name,address,aadhaar,pan_image_url,aadhaar_image_url,bank_image_url);

    await SendEmail(email,`${brand.BRAND_NAME} Account Registration Complete`,"",CustomerRegistrationEmail(TitleCase(name)),[],brand.INTERNAL_BCC);

    return { error: false, message: 'User account created successfully.', imageUrl: pan_image };
  } catch (error) {
    return { error: true, message: 'Something went wrong' };
  }
}

async function UploadFile(filename){
  return new Promise(async (resolve,reject)=>{
    const file_url = await UploadToAwsBucket(filename);
    fs.unlink((path.join(__dirname + `../../../Uploads/${filename}`)), (err) => {});
    resolve(file_url);
  })
}

async function InsertUserData (pan,email,mobile,name,address,aadhaar,pan_image_url,aadhaar_image_url,bank_image_url){
  return new Promise(async (resolve, reject) => {
      const query = `
          INSERT INTO user_accounts (
              primaryname,
              pan,
              primaryemail,
              address,
              mobile,
              aadhaar_no,
              pan_image,
              aadhaar_image,
              bank_cheque_image,
              status,
              input_timestamp
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CONVERT_TZ(NOW(), '+00:00', '+05:30'))
      `;

      const params = [
          name.toUpperCase(),
          pan,
          email,
          JSON.stringify(address),
          mobile,
          aadhaar,
          pan_image_url,
          aadhaar_image_url,
          bank_image_url,
          'Pending',
      ];
      try {
          await ExecuteQuery(query,params);
          resolve('User data inserted successfully.');
      } catch (error) {
          reject(error);
      }
  });
}

module.exports = SignupAccount;
