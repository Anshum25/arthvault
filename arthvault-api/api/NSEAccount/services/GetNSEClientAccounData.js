require('dotenv').config();
const axios = require('axios');
const { 
  generateAuthorizationToken, 
  buildHeaders, 
  createTLSAgent 
} = require("../../../exports/NseAuthGeneration");

const { NSE_INVEST_URL } = process.env;

/**
 * 🔹 Generic POST Request for NSE Invest
 */
async function nseInvestPost(endpoint, body1) {
  const authToken = generateAuthorizationToken();
  const headers = buildHeaders(authToken);
  const agent = createTLSAgent();

  console.log("Final NSE Payload:", body1)

  try {
    const response = await axios.post(
      `${NSE_INVEST_URL}${endpoint}`,
      body1,
      {
        headers,
        httpsAgent: agent,
        maxBodyLength: Infinity,
      }
    );
    return response.data;
  } catch (error) {
    console.error("❌ Error:", error.message);
    if (error.response) {
      console.error("🧾 Response Data:", error.response.data);
      console.error("📊 Status:", error.response.status);
    }
    throw error;
  }
}

module.exports = { nseInvestPost };

