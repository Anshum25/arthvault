import axios from "axios";

const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;
axios.defaults.baseURL = REQUEST_BASE_URL;
axios.defaults.withCredentials = true;

// Always resolves, so a failed request can never leave a screen waiting forever.
// - Success: the response body.
// - HTTP error with a JSON body (401, 501 "not recovered", ...): that body, which carries error: true.
// - No response (network down, timeout): { error: true, server_error: true, message }.
async function ServerRequest(params) {
  try {
    const response = await axios.request(params);
    return response.data;
  } catch (e) {
    const body = e && e.response && e.response.data;
    if (body && typeof body === "object") {
      return { error: true, status: e.response.status, ...body };
    }
    return {
      error: true,
      server_error: true,
      status: e && e.response ? e.response.status : 0,
      message: (e && e.message) || "Could not reach the server",
    };
  }
}

export default ServerRequest;
