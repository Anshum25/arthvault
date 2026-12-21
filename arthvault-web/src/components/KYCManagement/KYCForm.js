import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
import { Alert } from "../Body/CustomChartComponents/CustomAlert/CustomAlert";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function KYCForm({ data }) { return <NotRecovered name="KYCForm" />; }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function isUnder18(dateOfBirth) {
        const today = new Date();
        const birthDate = new Date(dateOfBirth);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age < 18;
    }
/* [missing line] */
/* [missing line] */
function isValidEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }
/* [missing line] */
/* [missing line] */
function isValidMobileNumber(mobileNumber) {
        const regex = /^\d{10}$/;
        return regex.test(mobileNumber);
    }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   inner function of KYCForm; the component state it uses (postObject, setPostObject, errors,
   setErrors, setTimer, pan, token) and the axios import were lost with the component body.
function savePostObjectSelect(key, value) {
        postObject[key] = value;
        console.log(postObject);
    }
*/
function savePostObjectSelect(key, value) { return notRecovered("KYCForm.savePostObjectSelect"); }
/* [missing line] */
function savePostObjectInput(key, value) { return notRecovered("savePostObjectInput"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function savePANLink(link) {
        savePostObjectInput('pan_location', link);
        Alert({
            TitleText: 'File Upload',
            Message: 'PAN file uploaded successfully',
            AutoClose: {
                Active: true,
                Line: true,
                LineColor: '#470985',
                Time: 3
            }
        })
    }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   inner function of KYCForm; the component state it uses (postObject, setPostObject, errors,
   setErrors, setTimer, pan, token) and the axios import were lost with the component body.
function saveNominee(index, key, value) {
        let nominees = postObject['nominees'];
        nominees[index][key] = value;
        setPostObject({
            ...postObject, nominees
        });
    }
*/
function saveNominee(index, key, value) { return notRecovered("KYCForm.saveNominee"); }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   inner function of KYCForm; the component state it uses (postObject, setPostObject, errors,
   setErrors, setTimer, pan, token) and the axios import were lost with the component body.
function nomineeDOBChange(index, key, value) {
        let nominees = postObject['nominees'];
        if (isUnder18(value)) {
            nominees[index][key] = value;
            nominees[index]['minor'] = true;
        }
        else {
            nominees[index][key] = value;
            nominees[index]['minor'] = false;
            nominees[index] = {
                ...nominees[index],
                'nominee_guardian_name': '',
                'nominee_guardian_address': '',
                'nominee_guardian_dob': ''
            }
        }
        setPostObject({
            ...postObject, nominees: [...nominees]
        });


    }
*/
function nomineeDOBChange(index, key, value) { return notRecovered("KYCForm.nomineeDOBChange"); }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   inner function of KYCForm; the component state it uses (postObject, setPostObject, errors,
   setErrors, setTimer, pan, token) and the axios import were lost with the component body.
function nomineePercentageChange(index, key, value) {
        const percentage_array = postObject['nominees'].map((n) => { return n.percentage || 0 });
        percentage_array[index] = value;
        const percentageSum = percentage_array.reduce((a, b) => { return a + b })
        if (percentageSum <= 100) {
            saveNominee(index, key, value)
        }
        else {
            Alert({
                TitleText: 'Warning',
                Message: 'Total nominee percentage must be 100',
                Band: true,
                BandColor: '#E51A4B',
                BoxColor: '#ffffff',
                TextColor: '#000000',
                AutoClose: {
                    Active: true,
                    Line: true,
                    LineColor: '#E51A4B',
                    Time: 3
                }
            })
        }
    }
*/
function nomineePercentageChange(index, key, value) { return notRecovered("KYCForm.nomineePercentageChange"); }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   inner function of KYCForm; the component state it uses (postObject, setPostObject, errors,
   setErrors, setTimer, pan, token) and the axios import were lost with the component body.
function addNominee(current) {
        let nominees = postObject['nominees'];
        nominees[current]['active'] = true;
        postObject['nominee_count'] = postObject['nominee_count'] + 1;
        setPostObject({
            ...postObject, nominees
        });
    }
*/
function addNominee(current) { return notRecovered("KYCForm.addNominee"); }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   inner function of KYCForm; the component state it uses (postObject, setPostObject, errors,
   setErrors, setTimer, pan, token) and the axios import were lost with the component body.
function removeNominee(current) {
        current -= 1;
        let nominees = postObject['nominees'];
        nominees[current] = {
            'active': false,
        };
        const nominee = nominees[current];
        nominees = nominees.filter((n, index) => { return index !== current });
        nominees.push(nominee);
        postObject['nominee_count'] = postObject['nominee_count'] - 1;
        setPostObject({
            ...postObject, nominees
        });
    }
*/
function removeNominee(current) { return notRecovered("KYCForm.removeNominee"); }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   inner function of KYCForm; the component state it uses (postObject, setPostObject, errors,
   setErrors, setTimer, pan, token) and the axios import were lost with the component body.
function sendOTP() {
        // if(postObject['email_id'])
        const email = postObject['email_id'] || '';
        if (email === '' || !isValidEmail(email)) {
            setErrors((prevState) => {
                const newState = { ...prevState };
                newState['email_id'] = "Please enter valid email id";
                return newState;
            })
        }
        else {
            axios.post(`${REQUEST_BASE_URL}/access/sendotp?email=${email}&verify=false`).then((response) => {
                const data = response.data;
                if (!data.error) {

                    Alert({
                        TitleText: 'One Time Password',
                        Message: 'OTP sent successfully',
                        AutoClose: {
                            Active: true,
                            Line: true,
                            LineColor: '#470985',
                            Time: 3
                        }
                    })
                    setTimer(30);

                }
                else {
                    setErrors((prevState) => {
                        const newState = { ...prevState };
                        newState['email_id'] = "Something went wrong";
                        return newState;
                    })
                }
            }).catch((error) => {

            });
        }
    }
*/
function sendOTP() { return notRecovered("KYCForm.sendOTP"); }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   inner function of KYCForm; the component state it uses (postObject, setPostObject, errors,
   setErrors, setTimer, pan, token) and the axios import were lost with the component body.
function validateOTP(otp) {
        const email = postObject['email_id'] || '';

        if (!email || email == '' || !isValidEmail(email)) {
            setErrors((prevState) => {
                const newState = { ...prevState };
                newState['email_id'] = "Please enter valid email id";
                return newState;
            })
        }
        else if (!otp || otp == '') {
            setErrors(prevState => {
                return {
                    ...prevState,
                    otp: "Please enter valid OTP!"
                }
            })
        }
        else {
            axios.post(`${REQUEST_BASE_URL}/access/validateotp?email=${email}&otp=${otp}&type=OTHER`).then(response => {
                console.log(response.data)
                if (!response.data.error) {
                    Alert({
                        TitleText: 'Email Verification',
                        Message: 'Email Address Verified Successfully',
                        AutoClose: {
                            Active: true,
                            Line: true,
                            LineColor: '#470985',
                            Time: 3
                        }
                    })
                    savePostObjectInput('email_verified', true);
                } else {
                    setErrors(prevState => {
                        return {
                            ...prevState,
                            otp: "Please enter valid OTP!"
                        }
                    })
                    console.log(errors);
                }
            })
                .catch(error => {
                    console.log(error);
                });
        }
    }
*/
function validateOTP(otp) { return notRecovered("KYCForm.validateOTP"); }
/* [missing line] */
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   inner function of KYCForm; the component state it uses (postObject, setPostObject, errors,
   setErrors, setTimer, pan, token) and the axios import were lost with the component body.
function handleSubmitForm() {

        axios.post(`${REQUEST_BASE_URL}/kyc/save?pan=${pan}&token=${token}`, { data: postObject })
            .then((response) => {
                console.log(response.data);
                Alert({
                    TitleText: 'KYC Data Update',
                    Message: 'Your Changes Are Saved Successfully',
                    AutoClose: {
                        Active: true,
                        Line: true,
                        LineColor: '#470985',
                        Time: 3
                    }
                })
            })
            .catch(error => {
                console.error('Error sending data:', error);
            });
    }
*/
function handleSubmitForm() { return notRecovered("KYCForm.handleSubmitForm"); }

export default KYCForm;
