import BRAND from "../../config/brand";
import React, { useEffect, useState } from "react";
import Axios from "axios";
import { Alert } from "../Body/CustomChartComponents/CustomAlert/CustomAlert";
import { GetRoleType } from "../../exports/RoleTypes";
import { GetCookie } from "../../exports/CookieManagement";
import Pulse from "../Loader/Pulse";
import UCCRegistration from "../UCCRegistration/UCCRegistration";
import CustomIconButton from "../Body/CustomChartComponents/CustomIconButton/CustomIconButton";
import { ArrowRight2 } from "../CustomComponents/SwiftIcon/Icons";
import { COLOR_VARS } from "../../exports/ColorVars";
import "../../css/UCCRegistration/UCCRegistration.css";

const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;

function ActivationAuth(vertical, BaseComponent) {
  return function Activation(props) {
    const [trigger, setTrigger] = useState(false);
    const [status, setStatus] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [isCheckingKYC, setIsCheckingKYC] = useState(false);
    const [kycData, setKycData] = useState(null);
    const [showKYCStatus, setShowKYCStatus] = useState(false);
    const [isRegisteringKYC, setIsRegisteringKYC] = useState(false);

    async function GetActivation() {
      const account_token = GetCookie("token");
      const response = await Axios(
        `${REQUEST_BASE_URL}/clientinfo/activation?token=${account_token}&vertical=${vertical}`
      );
      return response.data;
    }

    function ToggleTrigger() {
      setTrigger(!trigger);
    }

    function SendActivationRequest() {
      const account_token = GetCookie("token");
      return Axios.post(
        `${REQUEST_BASE_URL}/clientinfo/activation?token=${account_token}`,
        { vertical: vertical }
      )
        .then((response) => {
          const data = response.data;
          const { error } = data;
          if (error) {
            Alert({
              TitleText: "Failure",
              Message: "Something went wrong while sending activation request",
              AutoClose: {
                Active: true,
                Line: true,
                Time: 3,
              },
            });
            return false;
          } else {
            Alert({
              TitleText: "Success",
              Message: "Vertical activation request sent successfully",
              AutoClose: {
                Active: true,
                Line: true,
                Time: 3,
              },
            });
            ToggleTrigger();
            return true;
          }
        })
        .catch((error) => {
          console.log(error);
          Alert({
            TitleText: "Failure",
            Message: "Something went wrong while sending activation request",
            AutoClose: {
              Active: true,
              Line: true,
              Time: 3,
            },
          });
          return false;
        });
    }

    // Handle KYC Status Check
    const handleKYCCheck = async () => {
      setIsCheckingKYC(true);
      setShowKYCStatus(false);
      
      try {
        const token = GetCookie('token');
        
        // First fetch user data to get PAN from account code
        const userDataResponse = await Axios.get(`${REQUEST_BASE_URL}/ucc/user-data`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        let panNumber = '';
        if (userDataResponse.data.success) {
          panNumber = userDataResponse.data.data.primary_holder_pan || userDataResponse.data.data.pan || '';
        }
        // Now check KYC status with the PAN
        const response = await Axios.post(
          `${REQUEST_BASE_URL}/ucc/kyc-check`,
          {
            pan_no: panNumber
          },
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        if (response.data && response.data.success) {
          setKycData(response.data.data);
          setShowKYCStatus(true);
          
          // If KYC is validated, show form immediately
          if (response.data.data.kyc_status === 'S' && response.data.data.kyc_status_remark === 'KYC Validated') {
            setShowForm(true);
          }
        }
      } catch (error) {
        console.error('KYC Status Check Error:', error);
        setKycData({ error: 'Failed to check KYC status. Please try again.' });
        setShowKYCStatus(true);
      } finally {
        setIsCheckingKYC(false);
      }
    };

    const handleKYCValidation = () => {
      // For existing KYC that needs validation
      window.open('https://validate.cvlindia.com/CVLKRAVerification_V1/', '_blank');
    };

    const handleKYCRegistration = async () => {
      setIsRegisteringKYC(true);
      
      try {
        const token = GetCookie('token');
        
        // First fetch user data to get details for KYC registration
        const userDataResponse = await Axios.get(`${REQUEST_BASE_URL}/ucc/user-data`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        let registrationData = {};
        if (userDataResponse.data.success) {
          const userData = userDataResponse.data.data;
          
          const amcCodes = ['B', 'K', 'H', 'G', 'O', 'UK'];
          const randomAmcCode = amcCodes[Math.floor(Math.random() * amcCodes.length)];

          registrationData = {
            amcCode: randomAmcCode,
            panNo: userData.primary_holder_pan || userData.pan || '',
            mobileNo: userData.mobile || '',
            invEmail: userData.email || ''
          };
        }

        // Send KYC Fresh Registration request to NSE API
        const response = await Axios.post(
          `${REQUEST_BASE_URL}/ucc/kyc-register`,
          registrationData,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        if (response.data && response.data.success && response.data.data.link) {
          window.open(response.data.data.link, '_blank');
        } else {
          window.open('https://www.cvlindia.com/cvl-kra/', '_blank');
        }
      } catch (error) {
        console.error('KYC Registration Error:', error);
        // Fallback to default registration page on error
        window.open('https://www.cvlindia.com/cvl-kra/', '_blank');
      } finally {
        setIsRegisteringKYC(false);
      }
    };

    useEffect(() => {
      setStatus(false);
      setTimeout(() => {
        const user_role_type = GetRoleType(GetCookie("role"));
        if (user_role_type === "BROKER") {
          setStatus("active");
          return;
        } else {
          GetActivation()
            .then((data) => {
              const { error, status = "" } = data;
              if (error) {
                setStatus("pre-activation");
              } else {
                setStatus(status);
              }
            })
            .catch((error) => {
              setStatus("pre-activation");
            });
        }
      }, 1000);
    }, [trigger]);

    if (!status)
      return (
        <>
          <div className="activation-box">
            <Pulse />
          </div>
        </>
      );

    if (status === "active") {
      return <BaseComponent {...props} />;
    }

    // Show UCC Registration form when button is clicked
    if (status === "pre-activation" && showForm) {
      return <UCCRegistration ToggleTrigger={ToggleTrigger} vertical={vertical} SendActivationRequest={SendActivationRequest} />;
    } 

    // Show pulse loader in center when checking KYC
    if (status === "pre-activation" && isCheckingKYC) {
      return (
        <div className="activation-loader">
          <Pulse />
          <p>
            Checking KYC status, please wait...
          </p>
        </div>
      );
    }

    // Show pulse loader in center when registering KYC
    if (status === "pre-activation" && isRegisteringKYC) {
      return (
        <div className="activation-loader">
          <Pulse />
          <p>
            Processing KYC registration, please wait...
          </p>
        </div>
      );
    }

    // Show KYC status messages for different scenarios
    if (showKYCStatus && kycData && (kycData.kyc_status === "F" || kycData.error || kycData.kyc_status_remark === "NOT AVAILABLE")) {
      return (
        <div className="activation-box">
          <div className="activation-box-sec1">
            <span>KYC Status</span>
            <p>KYC Verification Failed</p>
          </div>

          <div className="activation-box-sec2">
            <p>
              The abi
            </p>
            <p>
              If we need anything, we will reach out to you. If there is anything,
              please feel free to email <strong>{BRAND.SUPPORT_EMAIL}</strong> quoting your PAN
              number in the subject line.
            </p>
          </div>

          <div className="activation-box-sec3">
            <button
              onClick={() => {
                handleKYCRegistration();
              }}
            >
               KYC Registration
            </button>
          </div>
        </div>
      );
    }
          
    // KYC Under Process
    if (showKYCStatus && kycData && kycData.kyc_status === 'S' && kycData.kyc_status_remark === 'UNDER_PROCESS') {
      return (
        <div className="kyc-status-display">
          <h3>KYC Under Process ⏳</h3>
          <p>
            Your KYC validation is currently under process. Please check back later.
          </p>
          {kycData.pan && <p><strong>PAN:</strong> {kycData.pan}</p>}
        </div>
      );
    }
    
    // KYC Registered (needs validation)
    if (showKYCStatus && kycData && kycData.kyc_status === 'S' && kycData.kyc_status_remark === 'KYC REGISTERED') {
      return (
        <div className="kyc-status-display">
          <h3>KYC Registered</h3>
          <p>
            Your KYC is registered but not yet validated. Please validate your KYC to proceed.
          </p>
          {kycData.pan && <p><strong>PAN:</strong> {kycData.pan}</p>}
          <CustomIconButton
            title="Validate KYC"
            onClick={handleKYCValidation}
            icon={<ArrowRight2 size={20} color={COLOR_VARS["SWIFT_COLOR6"]} />}
          />
        </div>
      );
    }

    // Show activation button for pre-activation status
    if (status === "pre-activation") {
      return (
        <ActivationBox
          status={status}
          vertical={vertical}
          ToggleTrigger={ToggleTrigger}
          onActivateClick={handleKYCCheck}
          isCheckingKYC={isCheckingKYC}
          kycData={kycData}
          showKYCStatus={showKYCStatus}
          onContinue={() => setShowForm(true)}
        />
      );
    }

    return (
      <ActivationBox
        status={status}
        vertical={vertical}
        ToggleTrigger={ToggleTrigger}
      />
    );
  };
}

function ActivationBox({ status, vertical, ToggleTrigger, onActivateClick, isCheckingKYC, kycData, showKYCStatus, onContinue }) {
  const [loading, setLoading] = useState(false);

  function GetActiovationStatus(status) {
    if (status === "pre-activation") {
      return "Pending Activation";
    } else if (status === "pending") {
      return "Activation in process";
    } else if (status === "deactive") {
      return "Deactivated";
    } else {
      return "";
    }
  }

  function GetActiovationInfo(status) {
    if (status === "pre-activation") {
      return (
        <>
          <p>
            Please process an activation request based on your interest. We will
            work in the background to activate this vertical for you.
          </p>
          <p>
            It might take 1-2 working days for us to complete the process. If we
            need anything, we will reach out to you.
          </p>
        </>
      );
    } else if (status === "pending") {
      return (
        <>
          <p>
            We are working on activating this vertical for you. It might take
            1-2 working days for us to complete the process.
          </p>
          <p>
            If we need anything, we will reach out to you. If there is anything,
            please feel free to email {BRAND.SUPPORT_EMAIL} quoting your PAN
            number in the subject line.
          </p>
        </>
      );
    }
    else if (status === "deactive") {
      return (
        <>
          <p>
            This vertical has been deactivated for you.
          </p>
          <p>
            If there is anything, please feel free to email {BRAND.SUPPORT_EMAIL} quoting your PAN
            number in the subject line.
          </p>
        </>
      );
    }
    else {
      return "";
    }
  }

  // Render KYC Status Display
  const renderKYCStatus = () => {
    if (!showKYCStatus || !kycData) return null;

    const getStatusInfo = () => {
      if (kycData.error) {
        return {
          type: 'error',
          title: 'Error Checking KYC ',
          message: kycData.error,
          showButton: false
        };
      }

      switch (kycData.kyc_status) {
        case 'S':
          if (kycData.kyc_status_remark === 'KYC Validated') {
            return {
              type: 'success',
              title: 'KYC Validated',
              message: 'Your KYC is validated and approved. Click Continue to proceed with registration.',
              showButton: true,
              buttonText: 'Continue'
            };
          } else if (kycData.kyc_status_remark === 'UNDER_PROCESS') {
            return {
              type: 'info',
              title: 'KYC Under Process',
              message: 'Your KYC validation is currently under process. Please check back later.',
              showButton: false
            };
          } else if(kycData.kyc_status_remark === 'KYC REGISTERED') {
            return {
              type: 'warning',
              title: 'KYC Registered ',
              message: 'Your KYC is registered but not yet validated. Please validate your KYC to proceed.',
              showButton: true,
              buttonText: 'Validate KYC'
            };
          }
          break;
        case 'F':
          return {
            type: 'error',
            title: 'KYC Failed ❌',
            message: `KYC Status: ${kycData.kyc_status_remark || 'Failed'}. Please contact support for assistance.`,
            showButton: false
          };
        default:
          return {
            type: 'info',
            title: 'KYC Status',
            message: `Status: ${kycData.kyc_status} - ${kycData.kyc_status_remark || 'Unknown status'}`,
            showButton: false
          };
      }
    };

    const statusInfo = getStatusInfo();
    if (!statusInfo) return null;

    return (
      <div className={`kyc-status-box kyc-status-${statusInfo.type}`}>
        <h4>{statusInfo.title}</h4>
        <p>{statusInfo.message}</p>
        {kycData.pan && <p><strong>PAN:</strong> {kycData.pan}</p>}
        {statusInfo.showButton && onContinue && (
          <button onClick={onContinue}>
            {statusInfo.buttonText || 'Continue'}
          </button>
        )}
      </div>
    );
  };

  return (
    <>
      <div className="activation-box">
        <div className="activation-box-sec1">
          <span>Account Status</span>
          <p>{GetActiovationStatus(status)}</p>
        </div>
        <div className="activation-box-sec2">{GetActiovationInfo(status)}</div>
        <div className="activation-box-sec3">
          {status === "pre-activation" ? (
            <>
              <button
                onClick={() => {
                  if (onActivateClick) {
                    onActivateClick();
                  }
                }}
              >
                Activate
              </button>
            </>
          ) : (
            <></>
          )}
        </div>
        
        {/* KYC Status Display */}
        {renderKYCStatus()}
      </div>
    </>
  );
}

export default ActivationAuth;