const { default: axios } = require("axios");

const { ZOOP_API_URL, ZOOP_APP_ID, ZOOP_API_KEY } = process.env;

async function GetPanDetails(pan) {
  const data = JSON.stringify({
    mode: "sync",
    data: {
      customer_pan_number: pan,
      consent: "Y",
      consent_text:
        "I hear by declare my consent agreement for fetching my information via ZOOP API",
    },
    task_id: "f26eb21e-4c35-4491-b2d5-41fa0e545a34",
  });

  const config = {
    method: "post",
    maxBodyLength: Infinity,
    url: `${ZOOP_API_URL}/in/identity/pan/pro`,
    headers: {
      "app-id": ZOOP_APP_ID,
      "api-key": ZOOP_API_KEY,
      "Content-Type": "application/json",
    },
    data: data,
  };

  try {
    const response = await axios.request(config);
    return response.data;
  } catch (error) {
    throw error;
  }
}

module.exports = GetPanDetails;

