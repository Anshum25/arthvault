import NotRecovered from "../NotRecovered/NotRecovered";
// [lines missing] (29 lines lost here, most likely imports)

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   AccessSignup() lost its state declarations, effects and JSX. The handlers below
   survived; they belong inside AccessSignup() and use its (lost) state.

function AccessSignup() {
  // [lines missing]
  // async function sendOTP() { ... }  (body lost)
  // [lines missing]
  async function validateOtp() {
    if (isEmpty(otp) || !checkLength(otp, 6)) {
      setError1("");
      setError2("Please enter correct otp");
    } else {
      setLoading(true);
      setLoadingMessage("Validating one time password...");

      const data = await ServerRequest({
        url: `/access/signup/validateotp`,
        data: {
          type: step === 1 ? "email" : "number",
          value: step === 1 ? email : number,
          otp: otp,
        },
        method: "post",
      });

      if (!data.error) {
        setTimeout(() => {
          setTimer(0);
          setError1("");
          setError2("");
          setLoading(false);
          setLoadingMessage(false);
          setOTPSent(false);
          setOTP("");
          handleNext();
        }, 2000);
      } else {
        setTimeout(() => {
          setError1("");
          setError2(data.message);
          setLoading(false);
          setLoadingMessage("");
        }, 1000);
      }
    }
  }
  // [lines missing]
  async function handleFileChange(e, setFile) {
    const file = e.target.files[0];

    if (file) {
      setFile(file);
    }

    setError1("");
    setError2("");

  }
  // [lines missing]
  function KeyUp1(e) {
    if (e.key === "Enter") {
      sendOTP();
    }
  }
  // [lines missing]
  function KeyUp2(e) {
    if (e.key === "Enter") {
      validateOtp();
    }
  }
  // [lines missing]
  async function handleSubmit() {
    if (!checkLength(aadhaar, 12)) {
      setError1("Please enter valid Aadhaar Number");
      setError2("");
      return;
    }

    if (!aadhaarFile) {
      setError1("");
      setError2("");
      Alert({
        TitleText: "Warning",
        Message: "Please upload aadhaar image",
        ...warning_config,
      });
      return;
    }

    if (!bankFile) {
      setError1("");
      setError2("");
      Alert({
        TitleText: "Warning",
        Message: "Please upload cheque image",
        ...warning_config,
      });
      return;
    }

    const myForm = new FormData();
    myForm.append("pan", pan);
    myForm.append("name", name);
    myForm.append("email", email);
    myForm.append("mobile", number);
    myForm.append('aadhaar', aadhaar);
    myForm.append("pan_image", panFile);
    myForm.append("aadhaar_image", aadhaarFile);
    myForm.append("bank_image", bankFile);

    // console.log(myForm)
    setLoading(true);
    setLoadingMessage("Submitting please wait...");

    const data = await ServerRequest({
      method: "POST",
      url: "/access/signup/account",
      data: myForm,
      headers: {
        "Content-type": "multipart/form-data",
      },
    });

    if (data.error) {
      setError1("");
      setError2(data.message);
      setLoading(false);
      setLoadingMessage("");
      return;
    }

    setLoading(false);
    setLoadingMessage("");
    handleNext();
  }
  // [lines missing]
}
*/
function AccessSignup() { return <NotRecovered name="AccessSignup" />; }

export default AccessSignup;
