import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
import ServerRequest from "../../exports/ServerRequest";

function FundsRequest({ setHistoryFlag, close = null }) { return <NotRecovered name="FundsRequest" />; }

async function GetCustomerDetails(token) {
      const data = await ServerRequest({
        method: "GET",
        url: `/clientinfo/swiftaccount?token=${token}`,
      });
      return data;
    }

async function GetMACustomers(token) {
      const data = await ServerRequest({
        method: "GET",
        url: `/portfolio/customers?token=${token}`,
      });
      return data;
    }

async function GetCashPosition(account_code) {
      const data = await ServerRequest({
        method: "GET",
        url: `/clientinfo/cashposition?account_code=${account_code}`,
      });
      return data;
    }

async function GetCustomerBrokers(account_code) {
      const data = await ServerRequest({
        method: "GET",
        url: `/clientinfo/brokers?account_code=${account_code}`,
      });
      return data;
    }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Inner handler of FundsRequest; depends on lost component state (setAmount, setUtr, setAmountError, setUtrError,
   setAction, setRequestType, request_types).
function ResetForm(refresh = false) {
    setAmount("");
    setUtr("");
    setAmountError("");
    setUtrError("");
    setAction("default");
    setRequestType(request_types[0]);
    if (refresh) {
      setHistoryFlag(Math.random());
    }
  }
*/
function ResetForm(refresh = false) { return notRecovered("FundsRequest.ResetForm"); }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Inner handler of FundsRequest; depends on lost component state (amount, utr, requestType, cash, customer, broker,
   setAction, ...) and lost imports (GetCookie, Alert, warning_config).
async function SubmitFundsRequest() {
    setAmountError("");
    setUtrError("");

    if (amount === "") {
      setAmountError("Please enter valid amount");
      return;
    }

    if (requestType === "Add Funds" && utr === "") {
      setUtrError("Please enter valid transaction number");
      return;
    }

    if (requestType === "Withdraw Funds" && parseFloat(amount) > cash) {
      setAmountError("You don't have enough amount to withdraw");
      return;
    }

    const token = GetCookie("token");

    const { account_code } = customer;

    setAction("loading");
    const data = await ServerRequest({
      method: "POST",
      url: `/funds/request?token=${token}`,
      data: {
        account_code: account_code,
        type: requestType === "Add Funds" ? "payin" : "payout",
        broker: broker,
        amount: parseFloat(amount).toFixed(2),
        utr_number: utr,
      },
    });

    if (data) {
      ResetForm(true);
      Alert({
        TitleText: "Success",
        Message: "Request submitted successfully!",
        ...warning_config,
      });
    } else {
      Alert({
        TitleText: "Warning",
        Message: "Something went wrong!",
        ...warning_config,
      });
    }

    setAction("default");
  }
*/
async function SubmitFundsRequest() { return notRecovered("FundsRequest.SubmitFundsRequest"); }

export default FundsRequest;
