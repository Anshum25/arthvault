require('dotenv').config();
const brand = require("../../../config/brand");
const { response } = require('express');
const { NEFT_RTGSEmailBody } = require('../../Templates/EmailTemplates/MFEmail/NEFT_RTGSEmailBody');
const { OrderCancelEmail } = require('../../Templates/EmailTemplates/MFEmail/OrderCancelEmail');
const { transactionEmailBody } = require('../../Templates/EmailTemplates/MFEmail/TransactionEmail');
const { Redemption } = require('../../Templates/EmailTemplates/MFEmail/Redemption');
const { RedemptionSuccess } = require('../../Templates/EmailTemplates/MFEmail/RedemptionSuccess');
const { RedemptionFailure } = require('../../Templates/EmailTemplates/MFEmail/RedemptionFailure');
const { findIFSC, findBankname, generateToken, getTodayDate } = require('../../../exports/Utils');
const SendEmail = require('../../Common/SendEmail');
const { nseInvestPost } = require('../services/GetNSEClientAccounData');
const { InsertOrderBookSipFromXSIP } = require('../services/InsertOrderBookSip');
const { InsertUtrNumber, InsertCancelOrder, UpdatePaymentLinkmOrder, InsertCancelSip } = require('../services/InsertUtrNumber');
const { insertOrderBook } = require('../services/insertOrderBook');
const { insertOrderBookSell } = require('../services/insertOrderBookSell');
const { generateTransactionEmail } = require('../../Templates/EmailTemplates/MFEmail/MFTransactionEmailBody');
const { findOrderIdByRegId } = require('../services/GetMatchSipOrder_Id');
const { generateSipAuthEmail } = require('../../Templates/EmailTemplates/MFEmail/SipAuthEmail');
const { SipCancelEmail } = require('../../Templates/EmailTemplates/MFEmail/SipStopEmial');
const { generateMandateAuthEmail } = require('../../Templates/EmailTemplates/MFEmail/MandateAuthMail');

async function getClientMasterReportController(req, res, next) {
  try {
    let accountCode;
    if (req.query.account_code) {
      accountCode = req.query.account_code;
    } else if (req.account_code) {
      accountCode = req.account_code;
    } else {
      return res.status(400).json({
        success: false,
        message: "account_code is required",
      });
    }

    const data = await nseInvestPost(
      "/nsemfdesk/api/v2/reports/client_master_report",
      { client_code: accountCode }
    );

    return res.json({ success: true, data });
  } catch (error) {
    console.error("❌ Failed to fetch client master report:", error.message);

    if (error.response) {
      console.error("📊 Status Code:", error.response.status);
      console.error("🧾 Response Data:", error.response.data);
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}


async function getMandateDataController(req, res, next) {
  let accountCode = req.query.account_code || req.account_code;
  try {
    const data = await nseInvestPost('/nsemfdesk/api/v2/reports/MANDATE_STATUS', { client_code: accountCode });

    return res.json({ success: true, data });

  } catch (error) {
    console.error("❌ Failed to fetch client master report:", error.message);

    if (error.response) {
      console.error("📊 Status Code:", error.response.status);
      console.error("🧾 Response Data:", error.response.data);
    }
  }
}

async function getPurchaseOrderEntryController(req, res, next) {
  const { body } = req

  try {
    const payload = {
      ...body,
      transaction_details: body.transaction_details.map(txn => ({
        ...txn,
        euin_number: process.env.EUIN,  // from env
        sub_broker_arn: process.env.ARN,  // from env
        euin_declaration: "Y"                // usually "Y" if EUIN is present
      }))
    };
    const data = await nseInvestPost('/nsemfdesk/api/v2/transaction/NORMAL', payload);

    return res.json({ success: true, data });

  } catch (error) {
    console.error("❌ Failed to fetch client master report:", error.message);

    if (error.response) {
      console.error("📊 Status Code:", error.response.status);
      console.error("🧾 Response Data:", error.response.data);
    }
  }
}

async function getSipOrderEntryController(req, res, next) {
  const { body } = req;
  try {
    const euinNumber = (process.env.EUIN || "").trim();
    const subBrokerArn = (process.env.ARN || "").trim();

    const payload1 = {
      ...body,
      reg_data: body.reg_data.map(txn => ({
        ...txn,
        euin_number: euinNumber,
        sub_broker_arn: subBrokerArn,
        euin_declaration: "Y"
      }))
    };

    // recovery: these four were assigned without a declaration (implicit globals shared across requests); scoped to this call
    let internal_ref_no, transfer_data, clientData, bankAccount;
    internal_ref_no = body.reg_data[0]?.internal_ref_no;
    transfer_data = body.transferData;
    clientData = body.clientAccounts
    bankAccount = body.bankAccount

    const xsipresponse = await nseInvestPost('/nsemfdesk/api/v2/registration/product/XSIP', payload1);

    if (xsipresponse.reg_data[0].reg_status === "REG_SUCCESS") {
      const payload2 = {
        "productType": "XSIP_REG",
        "productRefId": xsipresponse.reg_data[0].reg_id
      }

      await InsertOrderBookSipFromXSIP(xsipresponse, internal_ref_no, transfer_data, bankAccount)

      const authRes = await nseInvestPost('/nsemfdesk/api/v2/reports/GET_LINK', payload2);
      console.log(authRes)

      const authEmail = await SendEmail(
        clientData[0].email,
        "SIP Authorisation",
        "",
        generateSipAuthEmail({
          trans_type: "SIP",
          clientData: clientData[0],
          transfer_data: transfer_data,
          payment_link: authRes.firstHolderLink
        })
        ,
        [],
        [brand.BACKOFFICE_EMAIL].filter(Boolean))

      console.log(authEmail)
    }


    return res.json({ success: true, data: xsipresponse });
  } catch (err) {
    console.error("Error in XSIP registration:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
}

async function getProvsOrdersController(req, res) {
  const { body } = req;

  try {
    const data = await nseInvestPost('/nsemfdesk/api/v2/reports/PROV_ORDERS', body);

    return res.json({ success: true, data });

  } catch (error) {
    console.error("❌ Failed to fetch client master report:", error.message);

    if (error.response) {
      console.error("📊 Status Code:", error.response.status);
      console.error("🧾 Response Data:", error.response.data);
    }
  }
}
async function getOrdersStatusController(req, res) {
  const { body } = req;

  try {
    const data = await nseInvestPost('/nsemfdesk/api/v2/reports/ORDER_STATUS', body);

    return res.json({ success: true, data });

  } catch (error) {
    console.error("❌ Failed to fetch client master report:", error.message);

    if (error.response) {
      console.error("📊 Status Code:", error.response.status);
      console.error("🧾 Response Data:", error.response.data);
    }
  }
}


async function getOrderLifecycleReportController(req, res) {
  const { body } = req;

  try {
    const data = await nseInvestPost('/nsemfdesk/api/v2/reports/order_lifecycle', body);

    return res.json({ success: true, data });

  } catch (error) {
    console.error("❌ Failed to fetch client master report:", error.message);

    if (error.response) {
      console.error("📊 Status Code:", error.response.status);
      console.error("🧾 Response Data:", error.response.data);
    }
  }
}

async function getPurchasePaymentController(req, res) {
  const { body } = req
  try {
    // const { transaction_details,clientData,transfer_data,selectedTxnType,vpa } = req.body;

    const transaction_details = body.transaction_details
    const clientData = body.clientAccounts
    const transfer_data = body.transferData
    const selectedTxnType = body.selectedTxnType
    const vpa = body.vpa

    const orderIds = transaction_details.map(t => t.trxn_order_id).join(",");
    const bankAccount = transaction_details[0].account_no
    const clientCode = transaction_details[0].client_code
    const ifsc = findIFSC(clientData[0], bankAccount);
    const bank_name = findBankname(clientData[0], bankAccount)
    const internal_id = transaction_details[0].order_ref_number

    const payload = {
      payment_mode: selectedTxnType,
      client_code: clientCode,
      order_ids: orderIds,
      bank_account_no: bankAccount,
      ifsc: ifsc,
      vpa: vpa,
      callback_url: `${brand.API_PUBLIC_URL}/api/v1/nse/payment-callback`
    };

    const neftPayload = {
      client_code: clientCode,
      bank_name: bank_name,
      order_ids: orderIds,
      account_no: bankAccount,
      ifsc: ifsc,
      internal_id: internal_id
    }

    if (selectedTxnType === "NEFT/RTGS") {
      const payment_type = selectedTxnType
      const payment_link = generateToken(neftPayload)

      const TrxEmail = await SendEmail(
        clientData[0].email,
        "Purchase Payment via NEFT/RTGS",
        "",
        NEFT_RTGSEmailBody({
          trans_type: "LUMPSUM",
          clientData: clientData[0],
          transaction_details: transaction_details,
          transfer_data: transfer_data,
          payment_type: selectedTxnType,
          bank_name: bank_name,
          payment_link: payment_link
        })
        ,
        [],
        [brand.BACKOFFICE_EMAIL].filter(Boolean))

      console.log(payment_link, "encodedData")
      await insertOrderBook(body, payment_type, payment_link)

      console.log(TrxEmail)
      return res.json({ status: "success", msg: "Email has been sent" });
    } else {
      const data = await nseInvestPost(
        '/nsemfdesk/api/v2/payments/purchase_payment',
        payload
      );

      const short_url = data.short_url
      const payment_type = data.payment_mode
      const payment_link = selectedTxnType === "UPI" ? generateToken(payload) : short_url || null;
      console.log(data)

      if (data.status === "Success" || data.status === "success") {
        const TrxEmail = await SendEmail(
          clientData[0].email,
          selectedTxnType === "UPI" ? "Purchase Payment via UPI" : "Purchase Payment Link/Details",
          "",
          transactionEmailBody("LumSum", clientData[0], transaction_details, transfer_data, selectedTxnType, short_url),
          [],
          [brand.BACKOFFICE_EMAIL].filter(Boolean))

        await insertOrderBook(body, payment_type, payment_link)

        console.log(TrxEmail)
      }

      return res.json({ success: true, data });
    }

  } catch (error) {
    console.error("❌ Failed to process purchase payment:", error.message);

    if (error.response) {
      console.error("📊 Status Code:", error.response.status);
      console.error("🧾 Response Data:", error.response.data);
      return res.status(error.response.status).json({
        success: false,
        message: error.response.data,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}
async function getSipPurchasePaymentController(req, res) {
  const { body } = req;
  console.log(body)
  try {
    const transaction_details = body.transaction_details
    const clientData = body.clientAccounts
    const transfer_data = body.transferData
    const selectedTxnType = body.selectedTxnType
    const vpa = body.vpa
    const account_no = body.bankAccount

    const orderIds = transaction_details.map(t => t.order_id).join(",");
    const clientCode = transaction_details[0].client_code
    const ifsc = findIFSC(clientData[0], account_no);
    const bank_name = findBankname(clientData[0], account_no)
    const internal_id = transaction_details[0].order_ref_number

    const payload = {
      payment_mode: selectedTxnType,
      client_code: clientCode,
      order_ids: orderIds,
      bank_account_no: account_no,
      ifsc: ifsc,
      vpa: vpa,
      callback_url: `${brand.API_PUBLIC_URL}/api/v1/nse/payment-callback`
    };

    const neftPayload = {
      client_code: clientCode,
      bank_name: bank_name,
      order_ids: orderIds,
      account_no: account_no,
      ifsc: ifsc,
      internal_id: internal_id
    }

    if (selectedTxnType === "NEFT/RTGS") {
      const payment_type = selectedTxnType
      const payment_link = generateToken(neftPayload)

      const TrxEmail = await SendEmail(
        clientData[0].email,
        `${brand.BRAND_NAME}: Purchase Payment via NEFT/RTGS`,
        "",
        generateTransactionEmail({
          trans_type: "SIP",
          clientData: clientData[0],
          transaction_details: transaction_details,
          transfer_data: transfer_data,
          payment_type: selectedTxnType,
          bank_name: bank_name,
          payment_link: payment_link
        })
        ,
        [],
        [brand.BACKOFFICE_EMAIL].filter(Boolean))

      console.log(payment_link, "encodedData")
      await insertOrderBook("Buy", body, payment_type, payment_link)

      console.log(TrxEmail)
      return res.json({ status: "success", msg: "Email has been sent" });
    } else {
      const data = await nseInvestPost(
        '/nsemfdesk/api/v2/payments/purchase_payment',
        payload
      );

      const short_url = data.short_url
      const payment_type = data.payment_mode
      const payment_link = selectedTxnType === "UPI" ? generateToken(payload) : short_url || null;
      console.log(data)

      if (data.status === "Success" || data.status === "success") {
        const TrxEmail = await SendEmail(
          clientData[0].email,
          selectedTxnType === "UPI" ? `${brand.BRAND_NAME}: Purchase Payment via UPI` : `${brand.BRAND_NAME}: Purchase Payment Link/Details`,
          "",
          generateTransactionEmail({
            trans_type: "SIP",
            clientData: clientData[0],
            transaction_details: transaction_details,
            transfer_data: transfer_data,
            payment_type: selectedTxnType,
            bank_name: null,
            payment_link: payment_link
          }),
          [],
          [brand.BACKOFFICE_EMAIL].filter(Boolean))

        await insertOrderBook("Buy", body, payment_type, payment_link)

        console.log(TrxEmail)
      }

      return res.json({ success: true, data });
    }

  } catch (error) {
    console.error("❌ Failed to process purchase payment:", error.message);

    if (error.response) {
      console.error("📊 Status Code:", error.response.status);
      console.error("🧾 Response Data:", error.response.data);
      return res.status(error.response.status).json({
        success: false,
        message: error.response.data,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

const ResendUpiController = async (req, res) => {
  const { body } = req
  try {
    const transaction_details = body.transaction_details
    const clientData = body.clientAccounts
    const selectedTxnType = body.selectedTxnType
    const vpaData = body.vpaData

    const payload = vpaData

    const data = await nseInvestPost(
      '/nsemfdesk/api/v2/payments/purchase_payment',
      payload
    );

    console.log(data)
    const payment_link = generateToken(payload)
    if (data.status === "Success" || data.status === "success") {
      const TrxEmail = await SendEmail(
        clientData[0].email,
        selectedTxnType === "UPI" ? "Purchase Payment via UPI" : "Purchase Payment Link/Details",
        "",
        transactionEmailBody(clientData[0], transaction_details, null, null, "LumSum", selectedTxnType),
        [],
        [brand.BACKOFFICE_EMAIL].filter(Boolean))

      await UpdatePaymentLinkmOrder(transaction_details[0].internal_order_id, payment_link)

      console.log(TrxEmail)
    }

    return res.json({ success: true, data });

  } catch (error) {
    console.error("❌ Failed to process purchase payment:", error.message);

    if (error.response) {
      console.error("📊 Status Code:", error.response.status);
      console.error("🧾 Response Data:", error.response.data);
      return res.status(error.response.status).json({
        success: false,
        message: error.response.data,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}
const ResendPaymentLinkController = async (req, res) => {
  const { body } = req
  console.log(body)
  try {
    const transaction_details = body.transaction_details
    const clientData = body.clientAccounts
    const selectedTxnType = body.selectedTxnType
    const short_url = body.payment_link

    const TrxEmail = await SendEmail(
      clientData[0].email,
      selectedTxnType === "UPI" ? "Purchase Payment via UPI" : "Purchase Payment Link/Details",
      "",
      transactionEmailBody("LumSum", clientData[0], transaction_details, null, selectedTxnType, short_url),
      [],
      [brand.BACKOFFICE_EMAIL].filter(Boolean))

    console.log(TrxEmail)

    return res.json({ success: true, msg: "email sent" });

  } catch (error) {
    console.error("❌ Failed to process purchase payment:", error.message);

    if (error) {
      console.error("📊 Status Code:", error.response.status);
      console.error("🧾 Response Data:", error.response.data);
      return res.status(error.response.status).json({
        success: false,
        message: error.response.data,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

const PostUtrNumberController = async (req, res) => {
  const { body } = req
  try {
    const { orders, utr_number, data, transfer_date } = body
    console.log("utr body :", body)

    const orderIds = data.order_ids.split(",");

    const formatDate = (dateStr) => {
      if (!dateStr) return "";
      const d = new Date(dateStr);
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    };

    // Map each order id into utr_details object
    const utr_details = orderIds.map(order_id => ({
      client_code: data.client_code,
      bank_name: data.bank_name,
      account_no: data.account_no,
      ifsc: data.ifsc,
      utr_no: utr_number,
      transfer_date: formatDate(transfer_date),
      order_id: order_id.trim(), // ensure no spaces
    }));

    console.log(utr_details);

    const data1 = await nseInvestPost(
      '/nsemfdesk/api/v2/transaction/UTRUPDATE',
      { utr_details: utr_details }
    );

    const sql = await InsertUtrNumber(data.internal_id, utr_number)

    console.log(sql)

    res.json({ success: true, response: data1 })
    console.log(data1)
  } catch (error) {
    console.log(error.data)
  }
}

const OrderCancelController = async (req, res) => {
  try {
    const { body } = req;

    // Ensure body is always treated as an array
    const transactions = Array.isArray(body.transactions) ? body.transactions : [body.transactions];
    const clientData = body.clientData

    const can_data = transactions.map(t => ({
      client_code: t.account_code,
      order_no: t.transaction_ref_number,
      remarks: `Cancel order ${t.transaction_ref_number}`
    }));

    console.log("can_data =>", can_data);

    const data1 = await nseInvestPost(
      '/nsemfdesk/api/v2/cancellation/ORDER_CAN',
      { can_data: can_data }
    );
    console.log(data1)
    if (data1.can_data[0].can_status === "CAN SUCCESS") {
      const TrxEmail = await SendEmail(
        clientData[0].email,
        "Order Cancellation",
        "",
        OrderCancelEmail(clientData[0], transactions),
        [],
        [brand.BACKOFFICE_EMAIL].filter(Boolean))
      await InsertCancelOrder(transactions[0].internal_order_id)
      console.log(TrxEmail)

    }

    return res.json({ success: true, response: data1 });
  } catch (error) {
    console.error("OrderCancelController Error =>", error.message || error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

const OrderEntryRedemptionController = async (req, res) => {
  try {
    const { body } = req;

    const payload = {
      ...body,
      transaction_details: body.transaction_details.map(txn => ({
        ...txn,
        euin_number: process.env.EUIN,
        sub_broker_arn: process.env.ARN,
        euin_declaration: "Y"
      }))
    };

    const data = await nseInvestPost('/nsemfdesk/api/v2/transaction/NORMAL', payload);
    // Extract client info for email
    const transaction_details = data.transaction_details || [];
    const clientData = body.clientData || {};
    const transferData = body.transferData || [];
    // Send ONE email notification based on transaction results
    if (transaction_details.length > 0) {
      const successfulTransactions = transaction_details.filter(txn => txn.trxn_status === "TRXN SUCCESS");
      const failedTransactions = transaction_details.filter(txn => txn.trxn_status === "TRXN FAILED");
      const firstSuccessfulTxn = successfulTransactions[0];

      console.log(`✅ Found ${successfulTransactions.length} successful transactions`);
      console.log(`❌ Found ${failedTransactions.length} failed transactions`);

      if (failedTransactions.length > 0) {
        console.log("Failed transaction details:", failedTransactions.map(txn => ({
          scheme_code: txn.scheme_code,
          trxn_status: txn.trxn_status,
          trxn_remark: txn.trxn_remark
        })));
      }

      // Only send email if there are successful transactions
      if (successfulTransactions.length > 0 && firstSuccessfulTxn) {
        const name =
          [clientData.primary_holder_first_name, clientData.primary_holder_middle_name, clientData.primary_holder_last_name]
            .filter((v) => v && v !== "N/A").join(" ");

        try {
          // Get authorization link from NSE for the first successful transaction only
          let authLink = "";
          try {
            const linkPayload = {
              productType: "RED",
              productRefId: firstSuccessfulTxn.trxn_order_id
            };

            const linkResponse = await nseInvestPost('/nsemfdesk/api/v2/reports/GET_LINK', linkPayload);
            authLink = linkResponse?.firstHolderLink || "";
            console.log("Auth link generated for first successful transaction:", authLink);
          } catch (linkError) {
            console.error("Failed to get authorization link:", linkError);
          }

          // Prepare detailed redemption information for each successful transaction
          const redemptionDetails = successfulTransactions.map(txn => {
            const matchingTransfer = transferData.find(t => t.folio_no === txn.folio_no);
            return {
              schemeName: matchingTransfer?.scheme_name || matchingTransfer?.Scheme_Name || "N/A",
              folioNo: txn.folio_no || "N/A",
              orderId: txn.trxn_order_id,
              amount: parseFloat(matchingTransfer?.selectedAmount || 0).toFixed(2),
              units: parseFloat(matchingTransfer?.new_units || matchingTransfer?.units || 0).toFixed(2),
              currentNav: matchingTransfer?.current_nav || "N/A",
              status: txn.trxn_status
            };
          });

          // Calculate total amount
          const totalSuccessfulAmount = redemptionDetails.reduce((sum, detail) => {
            return sum + parseFloat(detail.amount);
          }, 0);

          // Send ONE consolidated email with all redemption details
          await SendEmail(
            clientData.email || firstSuccessfulTxn.email,
            "Authorise Redemption Transaction",
            "",
            RedemptionSuccess(
              name,
              clientData.account_code || firstSuccessfulTxn.client_code,
              redemptionDetails.length === 1 ? redemptionDetails[0].schemeName : "Multiple Schemes",
              totalSuccessfulAmount.toFixed(2),
              redemptionDetails.length === 1 ? firstSuccessfulTxn.trxn_order_id : "",
              redemptionDetails.length === 1 ? redemptionDetails[0].units : redemptionDetails.reduce((sum, detail) => sum + parseFloat(detail.units), 0).toFixed(2),
              redemptionDetails.length === 1 ? redemptionDetails[0].currentNav : "Multiple NAVs",
              authLink,
              redemptionDetails // Pass all redemption details for display in email
            ),
            [],
            [brand.BACKOFFICE_EMAIL].filter(Boolean)
          );
          await insertOrderBookSell("Sell", body, null, authLink, transaction_details)

        } catch (emailError) {
          console.error("Failed to send redemption email:", emailError);
        }
      }
    }

    return res.json({ success: true, data });
  } catch (error) {
    console.error("❌ Failed to process redemption order:", error.message);

    if (error.response) {
      console.error("📊 Status Code:", error.response.status);
      console.error("🧾 Response Data:", error.response.data);
      return res.status(error.response.status).json({
        success: false,
        message: error.response.data,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}
const XSIPCancelController = async (req, res) => {
  try {
    const { body } = req;

    // Ensure body is always treated as an array
    const transactions = Array.isArray(body.transactions) ? body.transactions : [body.transactions];
    const clientData = body.clientData
    const ceaseSipOrderRefNumber = body.ceaseSipOrderRefNumber
    console.log(body)

    const can_data = transactions.map(t => ({
      client_code: clientData[0].client_code,
      xsip_reg_no: t.SIP_Registration_Number,
      remarks: t.code
    }));

    console.log("can_data =>", can_data);

    const data1 = await nseInvestPost(
      '/nsemfdesk/api/v2/cancellation/XSIP_CAN',
      { can_data: can_data }
    );
    console.log(data1)
    if (data1.can_data[0].can_status === "CAN_SUCCESS") {
      let authLink = "";
      try {
        const linkPayload = {
          productType: "XSIP_CAN",
          productRefId: transactions[0].SIP_Registration_Number
        };

        const linkResponse = await nseInvestPost('/nsemfdesk/api/v2/reports/GET_LINK', linkPayload);
        authLink = linkResponse?.firstHolderLink || "";
        console.log(linkResponse)
        console.log("authLink =>", authLink);
      } catch (linkError) {
        console.error("Failed to get authorization link:", linkError);
      }

      const TrxEmail = await SendEmail(
        clientData[0].email,
        "SIP Cancellation",
        "",
        SipCancelEmail(clientData[0], transactions, authLink),
        [],
        [brand.BACKOFFICE_EMAIL].filter(Boolean))
      await InsertCancelSip(transactions[0].internal_order_id, ceaseSipOrderRefNumber)
      console.log(TrxEmail)
    }

    return res.json({ success: true, response: data1 });
  } catch (error) {
    console.error("XSIPCancelController Error =>", error.message || error);
    return res.status(500).json({ success: false, error: error.message });
  }
};
// NSE Funds Logic (Not used currently)
const getNSEFundsController = async (req, res) => {
  try {
    const { client_code } = req.query;

    // Future implementation for NSE funds
    const data = await nseInvestPost('/nsemfdesk/api/v2/reports/NSE_FUNDS', {
      client_code: client_code
    });

    return res.json({ success: true, data });
  } catch (error) {
    console.error("❌ Failed to fetch NSE funds:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}
const PostPaymentCallback = async (req, res) => {

  console.log("NSE Callback:", req.body);
  // console.log("NSE Callback:", res);

  const outer = req.body?.json;
  console.log("Outer JSON string:", outer);

  const inner = JSON.parse(outer);
  console.log("Inner JSON string:", inner);

  const parsed = JSON.parse(inner);
  console.log("Parsed Object:", parsed);

  const { status } = parsed;

  console.log("Payment Status:", status);

  if (status === "CAPTURED" || status === "SUCCESS" || status === "success") {
    return res.redirect(`${brand.APP_URL}/static-content/successCallBackPage.html`);
  } else {
    return res.redirect(`${brand.APP_URL}/static-content/failureCallBackPage.html`);
  }
}

const ResendSipCancellationAuthLinkController = async (req, res) => {
  const { transactions, clientData } = req.body;

  try {
    const linkPayload = {
      productType: "XSIP_CAN",
      productRefId: transactions[0]?.sip_registration_number,
    };

    const linkResponse = await nseInvestPost('/nsemfdesk/api/v2/reports/GET_LINK', linkPayload);
    const authLink = linkResponse?.firstHolderLink || "";

    const TrxEmail = await SendEmail(
      clientData[0].email,
      "SIP Cancellation",
      "",
      SipCancelEmail(clientData[0], transactions, authLink),
      [],
      [brand.BACKOFFICE_EMAIL].filter(Boolean)
    );

    console.log("TrxEmail =>", TrxEmail, linkResponse);

    return res.json({ success: true, msg: "Auth link sent successfully", linkResponse });
  } catch (error) {
    console.error("Error in getting auth link", error);
    return res.status(500).json({ success: false, msg: "Server error", error: error.message });
  }
};

const MandateRegistrationController = async (req, res) => {
  const { body } = req;
  try {
    const { regdata, bankName } = body;
    const clientData = body.clientData[0];

    const data = await nseInvestPost(
      "/nsemfdesk/api/v2/registration/product/MANDATE",
      { reg_data: regdata }
    );

    const success = data?.reg_data?.[0]?.reg_status === "REG_SUCCESS";

    if (success) {
      const linkPayload = {
        productType: "MANDATE_AUTH",
        productRefId: data.reg_data[0].reg_id,
      };

      // ✅ delay helper
      const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

      await delay(2000); // wait 2 seconds before calling NSE again

      const linkResponse = await nseInvestPost(
        "/nsemfdesk/api/v2/reports/GET_LINK",
        linkPayload
      );

      const authLink = linkResponse?.firstHolderLink || "";

      console.log("Link Response =>", linkResponse);

      if (!linkResponse?.errorMessage) {
        // ✅ Only send email if no error
        const TrxEmail = await SendEmail(
          clientData.email,
          "Mandate Authorisation",
          "",
          generateMandateAuthEmail({ regdata, bankName, clientData, authLink }),
          [],
          [brand.BACKOFFICE_EMAIL].filter(Boolean)
        );

        console.log("TrxEmail =>", TrxEmail);
      }
    }

    return res.json({ success: true, data });
  } catch (error) {
    console.error("MandateRegistrationController Error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

const ResendMandateAuthLinkController = async (req, res) => {

  const { mandate, clientData } = req.body;
  console.log(mandate)

  try {
    const linkPayload = {
      productType: "MANDATE_AUTH",
      productRefId: mandate.mandateId,
    };

    const linkResponse = await nseInvestPost('/nsemfdesk/api/v2/reports/GET_LINK', linkPayload);
    const authLink = linkResponse?.firstHolderLink || "";

    const TrxEmail = await SendEmail(
      clientData[0].email,
      "Mandate Authorisation",
      "",
      generateMandateAuthEmail({ regdata: null, bankName: null, clientData, authLink, mandate }),
      [],
      [brand.BACKOFFICE_EMAIL].filter(Boolean)
    );

    console.log("TrxEmail =>", TrxEmail, linkResponse);

    return res.json({ success: true, msg: "Auth link sent successfully", linkResponse });
  } catch (error) {
    console.error("ResendMandateAuthLinkController Error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
}

// (async() => {
//   const payload = {
//   from_date: getTodayDate(),
//   to_date: getTodayDate(),
//   trans_type: "ALL",
//   order_type: "ALL",
//   sub_order_type: "ALL",
// }; 
// const data = await nseInvestPost('/nsemfdesk/api/v2/reports/PROV_ORDERS', payload);
// const provOrders = data.report_data;
// const orderId = findOrderIdByRegId(provOrders, regId);

// console.log("Matched Order ID:", orderId);
// })()

// recovery: original debug block commented out (code kept verbatim). It ran on every module load, sent a live
// NSE Invest GET_LINK request with a hard-coded mandate ref from the previous deployment, and had no error handling,
// so a failure became an unhandled rejection that ends the process at startup. Same pattern as the commented block above.
// (async () => {
//   const authdata = await nseInvestPost('/nsemfdesk/api/v2/reports/GET_LINK', {
//     productType: 'MANDATE_AUTH', productRefId: '2025100113299'
//   });
//
//   console.log("Matched Order ID:", authdata.firstHolderLink);
// })()

module.exports = {
  getClientMasterReportController,
  getMandateDataController,
  getProvsOrdersController,
  getOrdersStatusController,
  getOrderLifecycleReportController,
  getPurchasePaymentController,
  getPurchaseOrderEntryController,
  getSipOrderEntryController,
  PostUtrNumberController,
  OrderCancelController,
  ResendUpiController,
  ResendPaymentLinkController,
  OrderEntryRedemptionController,
  getNSEFundsController,
  XSIPCancelController,
  PostPaymentCallback,
  getSipPurchasePaymentController,
  ResendSipCancellationAuthLinkController,
  MandateRegistrationController,
  ResendMandateAuthLinkController
}