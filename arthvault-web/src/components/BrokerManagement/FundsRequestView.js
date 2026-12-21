import NotRecovered from "../NotRecovered/NotRecovered";
import { notRecovered } from "../NotRecovered/NotRecovered";
// [lines missing] (13 lines lost here, most likely imports)

function FundsRequestView() { return <NotRecovered name="FundsRequestView" />; }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   The helpers below were nested inside FundsRequestView() and used its lost state
   (request_id, navigate). Funds confirmation is money-path code, so they are stubbed.
   NOTE: the API now takes a signed link token instead of request_id:
   GET /funds/request?token=<token>  and  PUT /funds/request {token}
   (see arthvault-api/api/FundsManagement/services/FundsLinkToken.js).

function FundsRequestView() {
  // [lines missing] (8 lines)
    async function GetRequestDetails() {
      const data = await ServerRequest({
        method: "GET",
        url: `/funds/request?request_id=${request_id}`,
      });
      return data;
    }
  // [lines missing] (12 lines)
  function ConfirmFundsRequest(callback) {
    async function ConfirmRequest() {
      const data = await ServerRequest({
        method: "PUT",
        url: `/funds/request`,
        data: {
          request_id: request_id,
        },
      });
      return data;
    }

    ConfirmRequest().then((data) => {
      if (!data.error) {
        Alert({
          TitleText: 'Funds Request Confirmation',
          Message: 'Funds request have been confirmed successfully',
          Band: true,
          BandColor: '#67D098',
          BoxColor: '#ffffff',
          TextColor: '#000000',
          AutoClose: {
              Active: true,
              Line: true,
              LineColor: '#67D098',
              Time: 3
          }
        });

        callback();

        setTimeout(()=>{
          navigate("/");
        },3000);

      } else {
        throw new Error("Invalid Credentials");
      }
    }).catch(()=>{
      Alert({
        TitleText: "Funds Request Confirmation",
        Message: "Something went wrong while confirming the request",
        Band: true,
        BandColor: "#67D098",
        BoxColor: "#ffffff",
        TextColor: "#000000",
        AutoClose: {
          Active: true,
          Line: true,
          LineColor: "#67D098",
          Time: 3,
        },
      });

      callback();


    });
  }
  // [lines missing]
*/
async function GetRequestDetails() { return notRecovered("FundsRequestView.GetRequestDetails"); }

function ConfirmFundsRequest(callback) { return notRecovered("FundsRequestView.ConfirmFundsRequest"); }

export default FundsRequestView;
