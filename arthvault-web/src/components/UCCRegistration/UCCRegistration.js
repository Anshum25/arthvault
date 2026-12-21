import React, { useState, useEffect } from 'react';
import Axios from 'axios';
import { GetCookie } from '../../exports/CookieManagement';
import CustomSelect from '../Body/CustomChartComponents/CustomSelect/CustomSelect';
import CustomIconButton from '../Body/CustomChartComponents/CustomIconButton/CustomIconButton';
import CustomCheckBox from '../Body/CustomChartComponents/CustomCheckBox/CustomCheckBox';
import { ArrowDown2Bold, ArrowRight2Bold, ArrowRight2, Add } from '../CustomComponents/SwiftIcon/Icons';
import Pulse from '../Loader/Pulse';
import '../../css/UCCRegistration/UCCRegistration.css';
import { COLOR_VARS } from '../../exports/ColorVars';
import CustomInputDate from '../CustomComponents/CustomInputDate/CustomInputDate';

const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;

const UCCRegistration = ({ ToggleTrigger, vertical, SendActivationRequest }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitStatus, setSubmitStatus] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [expandedSections, setExpandedSections] = useState({ 1: true }); // Client Details always open by default
  const [showPreForm, setShowPreForm] = useState(false);
  const [showMainForm, setShowMainForm] = useState(true);
  const [showSectionAlert, setShowSectionAlert] = useState(false);
  const [sectionAlertMessage, setSectionAlertMessage] = useState('');
  const [isMinor, setIsMinor] = useState(false);
  const [isLoadingUserData, setIsLoadingUserData] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [showNomineeForm, setShowNomineeForm] = useState(false);


  // Dropdown options from database
  const [genderOptions, setGenderOptions] = useState([]);
  const [stateOptions, setStateOptions] = useState([]);
  const [countryOptions, setCountryOptions] = useState([]);
  const [occupationOptions, setOccupationOptions] = useState([]);
  const [relationOptions, setRelationOptions] = useState([]);
  const [nomineeRelationOptions, setNomineeRelationOptions] = useState([]);
  const [mobileEmailDeclarationFlagOptions, setMobileEmailDeclarationFlagOptions] = useState([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [formData, setFormData] = useState({
    // Client Details
    client_code: '',
    holding_nature: 'SI', // Fixed to Single
    gender: '',
    primary_holder_first_name: '',
    primary_holder_middle_name: '',
    primary_holder_last_name: '',
    primary_holder_dob_incorporation: '',
    primary_holder_pan: '',
    occupation_code: '',

    // Secondary/Third Holder Details
    second_holder_first_name: '',
    second_holder_middle_name: '',
    second_holder_last_name: '',
    third_holder_first_name: '',
    third_holder_middle_name: '',
    third_holder_last_name: '',

    // Bank Details
    bank_accounts: [
      {
        id: Date.now(),
        account_type: '',
        neft_ifsc_code: '',
        micr_no: '',
        bank_name: '',
        account_no: '',
        default_bank: false
      }
    ],
    dividend_pay_mode: '',

    // Address Details
    address_1: '',
    address_2: '',
    address_3: '',
    city: '',
    pin_code: '',
    state: '',
    country: 'INDIA',
    residence_phone: '',
    mobile_no: '',
    office_phone: '',
    office_fax: '',
    communication_mode: 'E',
    email: '',

    // Email/Mobile Declaration
    email_declaration_flag: '',
    mobile_declaration_flag: '',
    second_holder_email: '',
    second_holder_email_declaration: '',
    second_holder_mobile: '',
    second_holder_mobile_declaration: '',
    third_holder_email: '',
    third_holder_email_declaration: '',
    third_holder_mobile: '',
    third_holder_mobile_declaration: '',

    // Nominees Details
    nomination_opt: 'Yes',
    nominee_soa: 'Yes',
    nominees: [], // Start with empty array - nominees will be added via the form

    // KYC Detail
    kyc_type: 'E', // Always eKYC
    kyc_number: '',

  // Guardian details (for minor primary holder)
guardian_first_name: '',
guardian_middle_name: '',
  guardian_last_name: '',
guardian_dob: '',
guardian_pan: '',
guardian_relation: '',

    // Other Details
    aadhaar_updated: 'Y',
    mapin_id: '',
    lei_no: '',
    lei_validity: '',

    client_type: 'P',
    
    // Tax Status - Always Individual
    tax_status: isMinor ? '02' : '01', 
  });

  // Fetch user data and dropdown options on component mount
  useEffect(() => {
    fetchUserData();
    fetchDropdownOptions();

    // Load saved draft on mount
    (async function loadSavedDraft() {
      try {
        const token = GetCookie('token');
        const response = await Axios.get(`${REQUEST_BASE_URL}/ucc/save`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.data && response.data.success && response.data.data) {
          const saved = response.data.data.data || response.data.data; // handle variations
          // Merge saved data into formData (saved keys overwrite initial defaults)
          setFormData(prev => ({ ...prev, ...saved }));
          console.log('Loaded saved draft:', saved);

          // If saved DOB exists, check age and set minor flag accordingly
          const dob = saved.primary_holder_dob_incorporation || saved.primary_holder_dob || saved.primary_holder_dob_incorporation;
          if (dob) {
            checkAgeAndSetMinorStatus(dob);
          }

          // If saved guardian data already exists (from previous saves), ensure guardian section opens
          if (saved.primary_guardian_first_name || saved.primary_guardian_last_name || saved.primary_guardian_pan || saved.primary_guardian_relation) {
            setIsMinor(true);
          }
        }
      } catch (error) {
        console.error('Error loading saved draft:', error);
      }
    })();
  }, []);


  // Debug: Log tax status when main form is shown
  useEffect(() => {
  }, [showMainForm, formData.tax_status]);

  // Function to split full name into first, middle, and last name
  const splitFullName = (fullName) => {
    if (!fullName || typeof fullName !== 'string') {
      return { firstName: '', middleName: '', lastName: '' };
    }

    // Clean and split the name
    const nameParts = fullName.trim().split(/\s+/).filter(part => part.length > 0);

    if (nameParts.length === 0) {
      return { firstName: '', middleName: '', lastName: '' };
    } else if (nameParts.length === 1) {
      return { firstName: nameParts[0], middleName: '', lastName: '' };
    } else if (nameParts.length === 2) {
      return { firstName: nameParts[0], middleName: '', lastName: nameParts[1] };
    } else {
      const firstName = nameParts[0];
      const lastName = nameParts[nameParts.length - 1];
      const middleName = nameParts.slice(1, -1).join(' ');

      return { firstName, middleName, lastName };
    }
  };

  // Draft saved indicator (simple transient message)
  

  // Function to parse address JSON string and extract address components
  const parseAddressData = (addressData) => {
    console.log('parseAddressData called with:', addressData, 'Type:', typeof addressData);
    
    // If addressData is already an object, use it directly
    if (addressData && typeof addressData === 'object' && !Array.isArray(addressData)) {
      console.log('Address data is already an object, using directly');
      const result = {
        address_1: addressData.address_line_1 || addressData.address_1 || '',
        address_2: addressData.address_line_2 || addressData.address_2 || '',
        address_3: addressData.address_line_3 || addressData.address_3 || '',
        city: addressData.city || '',
        pin_code: addressData.pin_code || '',
        country: addressData.country || '',
  
      };
      console.log('Returning object address result:', result);
      return result;
    }
    
    if (!addressData || typeof addressData !== 'string') {
      console.log('Address data is empty or not a string, returning empty object');
      return {
        address_1: '',
        address_2: '',
        address_3: '',
        city: '',
        state: '',
        country: '',
        pin_code: ''
      };
    }

    try {
      // Try to parse the JSON string
      const addressObj = JSON.parse(addressData);
      console.log('Successfully parsed address JSON:', addressObj);

      const result = {
        address_1: addressObj.address_line_1 || '',
        address_2: addressObj.address_line_2 || '',
        address_3: addressObj.address_line_3 || '',
        city: addressObj.city || '',
        pin_code: addressObj.pin_code || '',
        country: addressObj.country || '',
      };
      
      console.log('Returning parsed address result:', result);
      return result;

    } catch (error) {
      console.error('Error parsing address JSON:', error);
      console.log('Falling back to manual string splitting');

      // Fallback: try to split the address string manually if JSON parsing fails
      const addressParts = addressData.split(',').map(part => part.trim());
      console.log('Address parts after splitting:', addressParts);

      const fallbackResult = {
        address_1: addressParts[0] || '',
        address_2: addressParts[1] || '',
        address_3: addressParts[2] || '',
        city: addressParts.length > 3 ? addressParts[addressParts.length - 3] : '',
        pin_code: addressParts.length > 2 ? addressParts[addressParts.length - 2] : '',
        country: addressParts.length > 1 ? addressParts[addressParts.length - 1] : '',
      };
      
      console.log('Returning fallback address result:', fallbackResult);
      return fallbackResult;
    }
  };

  const fetchUserData = async () => {
    try {
      const token = GetCookie('token');
      const response = await Axios.get(`${REQUEST_BASE_URL}/ucc/user-data`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      console.log('Fetch user data response:', response);
      if (response.data.success) {
        const userData = response.data.data;
       

        // Split the full name if it exists
        const fullName = userData.name || userData.primary_holder_first_name || '';
        const nameData = splitFullName(fullName);
        const addressData = parseAddressData(userData.address || userData.address_data);



        setFormData(prev => ({
          ...prev,
          client_code: userData.client_code || '',
          primary_holder_first_name: nameData.firstName || userData.primary_holder_first_name || '',
          primary_holder_middle_name: nameData.middleName || userData.primary_holder_middle_name || '',
          primary_holder_last_name: nameData.lastName || userData.primary_holder_last_name || '',
          primary_holder_pan: userData.primary_holder_pan || '',
          mobile_no: userData.mobile || '',
          email: userData.email || '',
          address_1: userData.address_1 || '',
          address_2: userData.address_2 || '',
          address_3: userData.address_3 || '',
          city: userData.city || '',
          pin_code: userData.pin_code || '',
    
          country: addressData.country || 'India'
        }));
        console.log('Form data after auto-fill:', {...formData, client_code: userData.client_code || '', primary_holder_pan: userData.primary_holder_pan || ''});
      } else {
        console.log('API response not successful:', response.data);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      // Don't show error to user for auto-fill failure
    } finally {
      setIsLoadingUserData(false);
    }
  };

  const fetchDropdownOptions = async () => {
    setIsLoadingOptions(true);
    try {
      // Fetch all dropdown options in parallel
      const [genderRes, stateRes, countryRes, occupationRes, relationRes, nomineeRelationRes, mobileEmailDeclarationFlagRes] = await Promise.all([
        Axios.get(`${REQUEST_BASE_URL}/ucc/options/gender`),
        Axios.get(`${REQUEST_BASE_URL}/ucc/options/state`),
        Axios.get(`${REQUEST_BASE_URL}/ucc/options/country`),
        Axios.get(`${REQUEST_BASE_URL}/ucc/options/occupation`),
        Axios.get(`${REQUEST_BASE_URL}/ucc/options/relation`),
        Axios.get(`${REQUEST_BASE_URL}/ucc/options/nominee-relation`),
        Axios.get(`${REQUEST_BASE_URL}/ucc/options/mobile-email-declaration-flag`) ,// New API call for mobile/email declaration flags
      ]);

      // Update state with fetched options
      if (genderRes.data.success) {
        setGenderOptions(genderRes.data.data);
      }

      if (stateRes.data.success) {
        setStateOptions(stateRes.data.data);

        // If formData.state exists but stores a state name instead of code, convert it to the option value (code)
        if (formData.state) {
          const stateList = stateRes.data.data || [];
          const matchByValue = stateList.find(opt => String(opt.value) === String(formData.state));
          if (!matchByValue) {
            const matchByLabel = stateList.find(opt => String(opt.label).toLowerCase() === String(formData.state).toLowerCase());
            if (matchByLabel) {
              setFormData(prev => ({ ...prev, state: matchByLabel.value }));
            }
          }
        }
      }

      if (relationRes.data.success) {
        setRelationOptions(relationRes.data.data);
      }

      console.log('Relation options set:', relationRes.data.data);
      if (nomineeRelationRes && nomineeRelationRes.data && nomineeRelationRes.data.success) {
        setNomineeRelationOptions(nomineeRelationRes.data.data);
        console.log('Nominee relation options fetched:', nomineeRelationRes.data.data);
      }

      if (mobileEmailDeclarationFlagRes.data.success) {
        setMobileEmailDeclarationFlagOptions(mobileEmailDeclarationFlagRes.data.data);
      }

      if (countryRes.data.success) {
        setCountryOptions(countryRes.data.data);
        if (formData.tax_status && formData.tax_status !== 'NRI' && !formData.country) {
          const indiaOption = countryRes.data.data.find(opt =>
            opt.label.toUpperCase().includes('INDIA') ||
            opt.value.toUpperCase().includes('INDIA') ||
            opt.value === '099'
          );

          if (indiaOption) {
            setFormData(prev => ({
              ...prev,
              country: indiaOption.value
            }));
          }
        }
      }

      if (occupationRes.data.success) {
        setOccupationOptions(occupationRes.data.data);
      }

    } catch (error) {
      console.error('Error fetching dropdown options:', error);
      // Fallback to hardcoded options if API fails
      setGenderOptions([
        { value: "M", label: "Male" },
        { value: "F", label: "Female" },
        { value: "O", label: "Other" },
        { value: "T", label: "Transgender" }
      ]);
      setStateOptions([
        { value: "MH", label: "Maharashtra" },
        { value: "DL", label: "Delhi" },
        { value: "KA", label: "Karnataka" }
      ]);
      setCountryOptions([{ value: "INDIA", label: "INDIA" }]);
      setOccupationOptions([
        { value: "BUSINESS", label: "Business" },
        { value: "SERVICE", label: "Service" },
        { value: "PROFESSIONAL", label: "Professional" }
      ]);
    } finally {
      setIsLoadingOptions(false);
    }
  };
  // Function to check age and set minor status
  const checkAgeAndSetMinorStatus = (dateOfBirth) => {
    if (!dateOfBirth) {
      setIsMinor(false);
      return;
    } 

    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    // Check if birthday has occurred this year
    const hasHadBirthdayThisYear = monthDiff > 0 || (monthDiff === 0 && today.getDate() >= birthDate.getDate());
    const actualAge = hasHadBirthdayThisYear ? age : age - 1;

    setIsMinor(actualAge < 18);
  };

  // Helper to format input values: uppercase by default except for email/mobile/numeric/date fields
  const formatInputValue = (name, value) => {
    if (value === null || value === undefined) return value;
    const lowerName = String(name).toLowerCase();
    const noUppercasePatterns = ['mobile', 'account_no', 'micr', 'pin', 'dob', 'date', 'fax', 'phone'];
    // Always uppercase PAN and IFSC
    if (lowerName.includes('pan') || lowerName.includes('ifsc') || lowerName.includes('neft_ifsc')) {
      return String(value).toUpperCase();
    }
    const shouldSkip = noUppercasePatterns.some(p => lowerName.includes(p));
    if (shouldSkip) return value;
    if (typeof value === 'string') return value.toUpperCase();
    return value;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const newValue = formatInputValue(name, value);
    setFormData(prev => ({
      ...prev,
      [name]: newValue
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Check age immediately when date of birth changes
    if (name === 'primary_holder_dob_incorporation') {
      checkAgeAndSetMinorStatus(value);
    }
  };

  const handleTaxStatusChange = (value) => {
    setFormData(prev => {
      const newFormData = {
        ...prev,
        tax_status: value
      };

      // Handle field changes based on tax status
      if (value === 'NRI') {
        // For NRI: Clear state (not applicable) and clear country to force selection
        newFormData.state = '';
        newFormData.country = ''; // Clear country to force user selection
      } else if (value !== 'NRI') {
        // For non-NRI: Set country to India
        const indiaOption = countryOptions.find(opt =>
          opt.label.toUpperCase().includes('INDIA') ||
          opt.value.toUpperCase().includes('INDIA') ||
          opt.value === '099' // Common code for India
        );
        if (indiaOption) {
          newFormData.country = indiaOption.value;
        } else {
          // Fallback if India not found in options yet
          newFormData.country = 'INDIA';
        }
      }

      return newFormData;
    });

    // Clear any existing errors
    setErrors(prev => {
      const newErrors = { ...prev };
      if (newErrors.tax_status) {
        newErrors.tax_status = '';
      }
      // Clear country error if we're auto-setting it
      if (value !== 'NRI' && newErrors.country) {
        newErrors.country = '';
      }
      // Clear state error if we're clearing it for NRI
      if (value === 'NRI' && newErrors.state) {
        newErrors.state = '';
      }
      return newErrors;
    });
  };

  // Function to fetch IFSC details from Razorpay API
  const fetchIFSCDetails = async (ifscCode, accountIndex) => {
    if (!ifscCode || ifscCode.length !== 11) return;

    try {
      const response = await fetch(`https://ifsc.razorpay.com/${ifscCode}`);
      
      if (response.ok) {
        const ifscData = await response.json();
        
        // Update the bank account with fetched details
        setFormData(prev => {
          const updatedAccounts = prev.bank_accounts.map((account, i) =>
            i === accountIndex 
              ? { 
                  ...account, 
                  bank_name: ifscData.BANK || account.bank_name,
                  micr_no: ifscData.MICR || account.micr_no
                } 
              : account
          );
          
          return {
            ...prev,
            bank_accounts: updatedAccounts
          };
        });

        console.log('IFSC Details fetched:', ifscData);
      } else {
        console.warn('IFSC code not found or invalid');
      }
    } catch (error) {
      console.error('Error fetching IFSC details:', error);
    }
  };

  const handleBankAccountChange = (index, field, value) => {
    const formattedValue = formatInputValue(field, value);
    
    // If IFSC code is being updated and it's 11 characters long, fetch bank details
    if (field === 'neft_ifsc_code' && formattedValue && formattedValue.length === 11) {
      fetchIFSCDetails(formattedValue, index);
    }
    
    setFormData(prev => {
      const updatedAccounts = prev.bank_accounts.map((account, i) =>
        i === index ? { ...account, [field]: formattedValue } : account
      );

      // Auto-set first filled account as default if no default is currently selected
      const hasDefaultBank = updatedAccounts.some(acc => acc.default_bank);
      if (!hasDefaultBank) {
        const firstFilledAccountIndex = updatedAccounts.findIndex(acc =>
          acc.account_type && acc.account_no && acc.neft_ifsc_code
        );
        if (firstFilledAccountIndex !== -1) {
          updatedAccounts[firstFilledAccountIndex].default_bank = true;
        }
      }

      // If the current account being updated becomes incomplete, remove its default status
      const currentAccount = updatedAccounts[index];
      if (currentAccount.default_bank &&
        (!currentAccount.account_type || !currentAccount.account_no || !currentAccount.neft_ifsc_code)) {
        currentAccount.default_bank = false;

        // Set another filled account as default
        const nextFilledAccountIndex = updatedAccounts.findIndex((acc, i) =>
          i !== index && acc.account_type && acc.account_no && acc.neft_ifsc_code
        );
        if (nextFilledAccountIndex !== -1) {
          updatedAccounts[nextFilledAccountIndex].default_bank = true;
        }
      }

      return {
        ...prev,
        bank_accounts: updatedAccounts
      };
    });
  };
  const addBankAccount = () => {
    if (formData.bank_accounts.length < 5) {
      setFormData(prev => ({
        ...prev,
        bank_accounts: [...prev.bank_accounts, {
          id: Date.now() + Math.random(), // Unique identifier
          account_type: '',
          neft_ifsc_code: '',
          micr_no: '',
          bank_name: '',
          account_no: '',
          default_bank: false
        }]
      }));
    }
  };

  const removeBankAccount = (indexToRemove) => {
    if (formData.bank_accounts.length > 1) {
      setFormData(prev => {
        // Create a deep copy to avoid reference issues
        const updatedAccounts = prev.bank_accounts
          .filter((_, index) => index !== indexToRemove)
          .map(account => ({ ...account }));

        // If the removed account was the default, set the first remaining account as default
        const hasDefaultAccount = updatedAccounts.some(account => account.default_bank);
        if (!hasDefaultAccount && updatedAccounts.length > 0) {
          // Find the first account with essential fields filled
          const firstFilledAccount = updatedAccounts.findIndex(account =>
            account.account_type && account.account_no && account.neft_ifsc_code
          );
          if (firstFilledAccount !== -1) {
            updatedAccounts[firstFilledAccount].default_bank = true;
          } else if (updatedAccounts.length > 0) {
            // If no account has all fields filled, just set the first one as default
            updatedAccounts[0].default_bank = true;
          }
        }

        return {
          ...prev,
          bank_accounts: updatedAccounts
        };
      });

      // Clear any related errors for the removed account
      setErrors(prev => {
        const newErrors = { ...prev };
        // Remove errors related to the removed account index
        Object.keys(newErrors).forEach(key => {
          if (key.includes(`_${indexToRemove + 1}`)) {
            delete newErrors[key];
          }
        });
        return newErrors;
      });
    }
  };
  const isNomineeComplete = (nominee) => {
    return nominee.nominee_name && nominee.nominee_relation && nominee.nominee_percentage;
  };

  // Render nominee table row
  const renderNomineeTableRow = (nominee, index) => {
    return (
      <tr key={index}>
        <td>{index === 0 ? '1st' : index === 1 ? '2nd' : '3rd'} Nominee</td>
        <td>{nominee.nominee_name || 'Not specified'}</td>
        <td>{
          // Try to find a human-friendly label from nomineeRelationOptions
          (nomineeRelationOptions && nomineeRelationOptions.length > 0)
            ? (nomineeRelationOptions.find(opt => String(opt.value) === String(nominee.nominee_relation))?.label || nominee.nominee_relation || 'Not specified')
            : (nominee.nominee_relation || 'Not specified')
        }</td>
        <td>{nominee.nominee_percentage ? `${nominee.nominee_percentage}%` : 'Not specified'}</td>
        <td>
          <div className="nominee-actions">
            <button
              type="button"
              onClick={() => editNominee(index)}
              className="edit-nominee-btn"
            >
              Edit
            </button>
            {formData.nominees.length > 1 && (
              <button
                type="button"
                onClick={() => removeNominee(index)}
                className="remove-nominee-btn"
              >
                Remove
              </button>
            )}
          </div>
        </td>
      </tr>
    );
  };

  // State for the nominee form (separate from saved nominees)
  const [currentNomineeForm, setCurrentNomineeForm] = useState({
    nominee_name: '',
    nominee_relation: '',
    nominee_percentage: '',
    nominee_dob: '',
    nominee_identity_type: '',
    nominee_identity_number: '',
    nominee_email: '',
    nominee_mobile: '',
    nominee_address_1: '',
    nominee_address_2: '',
    nominee_address_3: '',
    nominee_pincode: '',
    nominee_city: '',
    nominee_country: 'INDIA',
    is_minor: false,
    guardian_name: '',
    guardian_relation: ''
  });

  // Helper function to calculate if nominee is minor based on DOB
  const calculateIsMinor = (dob) => {
    if (!dob) return false;
    const today = new Date();
    const birthDate = new Date(dob);
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      return (age - 1) < 18;
    }
    return age < 18;
  };

  // Today's date string in YYYY-MM-DD format for max attribute on date inputs
  const yesterday = new Date();
yesterday.setDate(yesterday.getDate() - 1);
const todayStr = yesterday.toISOString().split('T')[0];


  // Format all fields of a nominee object using formatInputValue
  const formatNomineeFields = (obj = {}) => {
    const res = {};
    Object.keys(obj).forEach(key => {
      try {
        res[key] = formatInputValue(key, obj[key]);
      } catch (e) {
        res[key] = obj[key];
      }
    });
    return res;
  };

  // Helper function to calculate total percentage
  const getTotalPercentage = () => {
    return formData.nominees.reduce((total, nominee) => {
      return total + (parseFloat(nominee.nominee_percentage) || 0);
    }, 0);
  };

  // Nominee Management Functions
  const addNominee = () => {
    // Validate all required fields
    const requiredFields = [
      { field: 'nominee_name', error: 'current_nominee_name', message: 'Nominee name is required' },
      { field: 'nominee_relation', error: 'current_nominee_relation', message: 'Nominee relationship is required' },
      { field: 'nominee_percentage', error: 'current_nominee_percentage', message: 'Nominee percentage is required' },
      { field: 'nominee_identity_type', error: 'current_nominee_identity_type', message: 'Nominee identity type is required' },
      { field: 'nominee_identity_number', error: 'current_nominee_identity_number', message: 'Nominee identity number is required' },
      { field: 'nominee_email', error: 'current_nominee_email', message: 'Nominee email is required' },
      { field: 'nominee_mobile', error: 'current_nominee_mobile', message: 'Nominee mobile is required' },
      { field: 'nominee_address_1', error: 'current_nominee_address_1', message: 'Nominee address is required' },
      { field: 'nominee_pincode', error: 'current_nominee_pincode', message: 'Nominee pincode is required' },
      { field: 'nominee_country', error: 'current_nominee_country', message: 'Nominee country is required' }
    ];

    const newErrors = {};
    let hasErrors = false;

    requiredFields.forEach(({ field, error, message }) => {
      if (!currentNomineeForm[field] || currentNomineeForm[field].toString().trim() === '') {
        newErrors[error] = message;
        hasErrors = true;
      }
    });

    if (hasErrors) {
      console.error('AddNominee validation failed:', newErrors, 'currentNomineeForm:', currentNomineeForm);
      setErrors(prev => ({ ...prev, ...newErrors }));
      // Show a compact section alert with the first error message to help debug in UI
      const firstKey = Object.keys(newErrors)[0];
      if (firstKey) {
        setSectionAlertMessage(newErrors[firstKey]);
        setShowSectionAlert(true);
      }
      return;
    }

    // Validate email format
    const email = (currentNomineeForm.nominee_email || '').toString().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email)) {
      const err = { current_nominee_email: 'Invalid email address' };
      setErrors(prev => ({ ...prev, ...err }));
      setSectionAlertMessage(err.current_nominee_email);
      setShowSectionAlert(true);
      return;
    }

    // Validate mobile format (Indian 10-digit mobile starting with 6-9)
    const mobile = (currentNomineeForm.nominee_mobile || '').toString().trim();
    const mobileRegex = /^[6-9]\d{9}$/;
    if (mobile && !mobileRegex.test(mobile)) {
      const err = { current_nominee_mobile: 'Invalid mobile number.' };
      setErrors(prev => ({ ...prev, ...err }));
      setSectionAlertMessage(err.current_nominee_mobile);
      setShowSectionAlert(true);
      return;
    }

    // Validate nominee DOB is not in the future
    if (currentNomineeForm.nominee_dob) {
      try {
        const nDob = new Date(currentNomineeForm.nominee_dob);
        const now = new Date();
        if (nDob > now) {
          const err = { current_nominee_dob: 'DOB cannot be a future date' };
          setErrors(prev => ({ ...prev, ...err }));
          setSectionAlertMessage(err.current_nominee_dob);
          setShowSectionAlert(true);
          return;
        }
      } catch (e) {
        // ignore parse errors and let other validations handle it
      }
    }

    const percentage = parseFloat(currentNomineeForm.nominee_percentage);
    if (isNaN(percentage) || percentage <= 0 || percentage > 100) {
      setErrors(prev => ({ ...prev, current_nominee_percentage: 'Percentage must be between 1-100' }));
      return;
    }
    let currentTotal = getTotalPercentage();

    if (editingNomineeIndex !== null) {
      const originalPercentage = parseFloat(formData.nominees[editingNomineeIndex].nominee_percentage) || 0;
      currentTotal -= originalPercentage;
    }

    if (currentTotal + percentage > 100) {
      setErrors(prev => ({ ...prev, current_nominee_percentage: `Total percentage cannot exceed 100%. Current total: ${currentTotal}%` }));
      return;
    }
    if (currentTotal + percentage < 100) {
      setErrors(prev => ({ ...prev, current_nominee_percentage: `Total percentage cannot below 100%. Current total: ${currentTotal}%` }));
      return;
    }


    // Validate guardian name for minors
    if (currentNomineeForm.is_minor && !currentNomineeForm.guardian_name) {
      setErrors(prev => ({ ...prev, current_guardian_name: 'Guardian name is required for minor nominees' }));
      return;
    }

    if (editingNomineeIndex !== null) {
      // Update existing nominee (ensure formatting)
      setFormData(prev => ({
        ...prev,
        nominees: prev.nominees.map((nominee, i) =>
          i === editingNomineeIndex ? formatNomineeFields({ ...currentNomineeForm }) : nominee
        )
      }));

      // Clear editing state
      setEditingNomineeIndex(null);
    } else if (formData.nominees.length < 3) {
      // Add new nominee (ensure formatting)
      setFormData(prev => ({
        ...prev,
        nominees: [...prev.nominees, formatNomineeFields({ ...currentNomineeForm })]
      }));
    }

    // Clear the form for next nominee
    setCurrentNomineeForm({
      nominee_name: '',
      nominee_relation: '',
      nominee_percentage: '',
      nominee_dob: '',
      nominee_identity_type: '',
      nominee_identity_number: '',
      nominee_email: '',
      nominee_mobile: '',
      nominee_address_1: '',
      nominee_address_2: '',
      nominee_address_3: '',
      nominee_pincode: '',
      nominee_city: '',
      nominee_country: 'INDIA',
      is_minor: false,
      guardian_name: '',
      guardian_relation: ''
    });

    // Clear any form errors
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors.current_nominee_name;
      delete newErrors.current_nominee_relation;
      delete newErrors.current_nominee_percentage;
      delete newErrors.current_guardian_name;
      return newErrors;
    });

    // Hide the nominee form after successful submission
    setShowNomineeForm(false);
    setEditingNomineeIndex(null);
  };

  const removeNominee = (index) => {
    setFormData(prev => ({
      ...prev,
      nominees: prev.nominees.filter((_, i) => i !== index)
    }));
  };

  // State to track which nominee is being edited
  const [editingNomineeIndex, setEditingNomineeIndex] = useState(null);


  // Edit nominee function - loads nominee data back into the form
  const editNominee = (index) => {
    const nomineeToEdit = formData.nominees[index];

    // Load the nominee data into the current form
    setCurrentNomineeForm(formatNomineeFields({ ...nomineeToEdit }));

    // Track which nominee we're editing
    setEditingNomineeIndex(index);

    // Show the nominee form
    setShowNomineeForm(true);

    // Clear any existing errors
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors.current_nominee_name;
      delete newErrors.current_nominee_relation;
      delete newErrors.current_nominee_percentage;
      delete newErrors.current_guardian_name;
      return newErrors;
    });
  };

  // Function to show nominee form for adding new nominee
  const showAddNomineeForm = () => {
    // Reset form to empty state
    setCurrentNomineeForm({
      nominee_name: '',
      nominee_relation: '',
      nominee_percentage: '',
      nominee_dob: '',
      nominee_identity_type: '',
      nominee_identity_number: '',
      nominee_email: '',
      nominee_mobile: '',
      nominee_address_1: '',
      nominee_address_2: '',
      nominee_address_3: '',
      nominee_pincode: '',
      nominee_city: '',
      nominee_country: 'INDIA',
      is_minor: false,
      guardian_name: '',
      guardian_relation: ''
    });

    // Clear editing state
    setEditingNomineeIndex(null);

    // Show the form
    setShowNomineeForm(true);

    // Clear any existing errors
    setErrors(prev => {
      const newErrors = { ...prev };
      Object.keys(newErrors).forEach(key => {
        if (key.startsWith('current_')) {
          delete newErrors[key];
        }
      });
      return newErrors;
    });
  };

  // Function to cancel nominee form
  const cancelNomineeForm = () => {
    setShowNomineeForm(false);
    setEditingNomineeIndex(null);
    
    // Reset form
    setCurrentNomineeForm({
      nominee_name: '',
      nominee_relation: '',
      nominee_percentage: '',
      nominee_dob: '',
      nominee_identity_type: '',
      nominee_identity_number: '',
      nominee_email: '',
      nominee_mobile: '',
      nominee_address_1: '',
      nominee_address_2: '',
      nominee_address_3: '',
      nominee_pincode: '',
      nominee_city: '',
      nominee_country: 'INDIA',
      is_minor: false,
      guardian_name: '',
      guardian_relation: ''
    });

    // Clear errors
    setErrors(prev => {
      const newErrors = { ...prev };
      Object.keys(newErrors).forEach(key => {
        if (key.startsWith('current_')) {
          delete newErrors[key];
        }
      });
      return newErrors;
    });
  };

  // Handle changes to the current nominee form
  const handleCurrentNomineeChange = (field, value) => {
    const formattedValue = formatInputValue(field, value);
    setCurrentNomineeForm(prev => {
      const updatedForm = {
        ...prev,
        [field]: formattedValue
      };

      // Auto-calculate minor status when DOB changes
      if (field === 'nominee_dob') {
        updatedForm.is_minor = calculateIsMinor(value);
        // Clear guardian name if no longer minor
        if (!updatedForm.is_minor) {
          updatedForm.guardian_name = '';
          updatedForm.guardian_relation = '';
        }
      }

      return updatedForm;
    });

    // Clear error for this field when user starts typing
    if (errors[`current_${field}`]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[`current_${field}`];
        return newErrors;
      });
    }
    
  };
  


  const handleSelectChange = (fieldName) => (selectedValue) => {
    const formatted = formatInputValue(fieldName, selectedValue);
    setFormData(prev => ({
      ...prev,
      [fieldName]: formatted
    }));

    // Clear error for this field when a valid selection is made
    if (selectedValue && errors[fieldName]) {
      setErrors(prev => ({
        ...prev,
        [fieldName]: ''
      }));
    }
  };

  const toggleSection = (sectionNumber) => {
    // Check if previous sections are completed before allowing access
    const requiredPreviousSections = [];
    for (let i = 1; i < sectionNumber; i++) {
      requiredPreviousSections.push(i);
    }

    // Check if all previous required sections are completed
    const allPreviousCompleted = requiredPreviousSections.every(section =>
      completedSteps.includes(section)
    );

    // Always allow section 1 (Client Details) to be opened
    // For other sections, check if previous sections are completed
    if (sectionNumber === 1 || allPreviousCompleted) {
      setExpandedSections(prev => ({
        ...prev,
        [sectionNumber]: !prev[sectionNumber]
      }));
    } else {
      // Show alert box if trying to access incomplete section
      const firstIncompleteSection = requiredPreviousSections.find(section =>
        !completedSteps.includes(section)
      );


    }
  };

  const validateStepFields = (stepNumber) => {
    const stepErrors = {};
    switch (stepNumber) {
      case 1: // Client Details
        if (!formData.client_code) stepErrors.client_code = 'Client code is required';
        if (!formData.tax_status) stepErrors.tax_status = 'Tax status is required';
        // holding_nature is fixed to 'SI' (Single), no validation needed
        if (!formData.gender) stepErrors.gender = 'Gender is required';
        if (!formData.primary_holder_first_name) stepErrors.primary_holder_first_name = 'First name is required';
        if (!formData.primary_holder_last_name) stepErrors.primary_holder_last_name = 'Last name is required';
        if (!formData.primary_holder_dob_incorporation) stepErrors.primary_holder_dob_incorporation = 'Date of birth is required';
        else {
          // Ensure DOB is not a future date
          try {
            const pd = new Date(formData.primary_holder_dob_incorporation);
            const now = new Date();
            if (pd > now) {
              stepErrors.primary_holder_dob_incorporation = 'Date of birth cannot be a future date';
            }
          } catch (e) {
            // ignore parse errors
          }
        }
        if (!formData.primary_holder_pan) stepErrors.primary_holder_pan = 'PAN is required';
        if (!formData.occupation_code) stepErrors.occupation_code = 'Occupation is required';

        // Age validation and guardian requirement check
        if (formData.primary_holder_dob_incorporation) {
          const birthDate = new Date(formData.primary_holder_dob_incorporation);
          const today = new Date();
          const age = today.getFullYear() - birthDate.getFullYear();
          const monthDiff = today.getMonth() - birthDate.getMonth();

          // Check if birthday has occurred this year
          const hasHadBirthdayThisYear = monthDiff > 0 || (monthDiff === 0 && today.getDate() >= birthDate.getDate());
          const actualAge = hasHadBirthdayThisYear ? age : age - 1;

          if (actualAge < 18) {
            // Set minor status to show guardian fields
            setIsMinor(true);
            // Require guardian details instead of blocking with an age error
            if (!formData.guardian_first_name || formData.guardian_first_name.trim() === '') {
              stepErrors.guardian_first_name = 'Guardian first name is required for minors';
            }
            if (!formData.guardian_last_name || formData.guardian_last_name.trim() === '') {
              stepErrors.guardian_last_name = 'Guardian last name is required for minors';
            }
            if (!formData.guardian_dob) {
              stepErrors.guardian_dob = 'Guardian DOB is required for minors';
            } else {
              // Ensure guardian is at least 18 years old
              try {
                const gDob = new Date(formData.guardian_dob);
                const nowG = new Date();
                if (gDob > nowG) {
                  stepErrors.guardian_dob = 'Guardian DOB cannot be a future date';
                }
                const todayG = new Date();
                let gAge = todayG.getFullYear() - gDob.getFullYear();
                const gMonthDiff = todayG.getMonth() - gDob.getMonth();
                const gHasHadBirthday = gMonthDiff > 0 || (gMonthDiff === 0 && todayG.getDate() >= gDob.getDate());
                gAge = gHasHadBirthday ? gAge : gAge - 1;
                if (isNaN(gAge) || gAge < 18) {
                  stepErrors.guardian_dob = 'Guardian must be 18 years or above';
                }
              } catch (e) {
                // ignore parse errors, keep existing message if any
              }
            }
            if (!formData.guardian_pan) {
              stepErrors.guardian_pan = 'Guardian PAN is required for minors';
            } else if (formData.guardian_pan && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.guardian_pan)) {
              stepErrors.guardian_pan = 'Invalid guardian PAN format (e.g., ABCDE1234F)';
            }
            if (!formData.guardian_relation || formData.guardian_relation.trim() === '') {
              stepErrors.guardian_relation = 'Guardian relation is required for minors';
            }
          }
        }

        // PAN validation
        if (formData.primary_holder_pan && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.primary_holder_pan)) {
          stepErrors.primary_holder_pan = 'Invalid PAN format (e.g., ABCDE1234F)';
        }
        break;

      case 2: // Bank Details

        // At least one bank account is required
        if (!formData.bank_accounts || formData.bank_accounts.length === 0) {
          stepErrors.bank_accounts = 'At least one bank account is required';
        } else {
          // Validate first bank account (mandatory)
          const firstBank = formData.bank_accounts[0];
          if (!firstBank?.account_type) stepErrors.account_type_1 = 'Account type is required';
          if (!firstBank?.account_no) stepErrors.account_no_1 = 'Account number is required';
          if (!firstBank?.neft_ifsc_code) stepErrors.ifsc_code_1 = 'IFSC code is required';

          // IFSC validation
          if (firstBank?.neft_ifsc_code && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(firstBank.neft_ifsc_code)) {
            stepErrors.ifsc_code_1 = 'Invalid IFSC format (e.g., SBIN0000123)';
          }

          // Account number validation (should be numeric and reasonable length)
          if (firstBank?.account_no && (!/^\d+$/.test(firstBank.account_no) || firstBank.account_no.length < 8)) {
            stepErrors.account_no_1 = 'Account number should be at least 8 digits';
          }

          
        }
        break;

      case 3: // Address Details
        if (!formData.address_1) stepErrors.address_1 = 'Address line 1 is required';
        if (!formData.city) stepErrors.city = 'City is required';
        if (!formData.pin_code) stepErrors.pin_code = 'Pin code is required';
        if (!formData.email) stepErrors.email = 'Email is required';
        if (!formData.mobile_no) stepErrors.mobile_no = 'Mobile number is required';
        if(!formData.mobile_declaration_flag) stepErrors.mobile_declaration_flag = 'Mobile declaration is required';
        if(!formData.email_declaration_flag) stepErrors.email_declaration_flag = 'Email declaration is required';

        // For Individual (always): State and Country are required
        if (!formData.state || formData.state === '' || formData.state === 'Select State' || formData.state.trim() === '') {
          stepErrors.state = 'State is required';
        }
        if (!formData.country || formData.country === '' || formData.country === 'Select Country') {
          stepErrors.country = 'Country is required';
        }

        // Email validation
        if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          stepErrors.email = 'Invalid email format';
        }

        // Mobile validation
        if (formData.mobile_no && !/^[6-9]\d{9}$/.test(formData.mobile_no)) {
          stepErrors.mobile_no = 'Invalid mobile number';
        }

        // Pin code validation
        if (formData.pin_code && !/^[1-9][0-9]{5}$/.test(formData.pin_code)) {
          stepErrors.pin_code = 'Invalid pin code (6 digits)';
        }
        break;

      case 4: // Nominees Details
        // Validate that at least one nominee exists
        if (formData.nominees.length === 0) {
          stepErrors.nominees_required = 'At least one nominee is required';
          break;
        }

        // Progressive validation for each nominee
        let totalPercentage = 0;
        let hasBasicErrors = false;

        formData.nominees.forEach((nominee, index) => {
          // Validate all required fields
          const requiredNomineeFields = [
            { field: 'nominee_name', message: 'Nominee name is required' },
            { field: 'nominee_relation', message: 'Nominee relationship is required' },
            { field: 'nominee_percentage', message: 'Nominee percentage is required' },
            { field: 'nominee_identity_type', message: 'Nominee identity type is required' },
            { field: 'nominee_identity_number', message: 'Nominee identity number is required' },
            { field: 'nominee_email', message: 'Nominee email is required' },
            { field: 'nominee_mobile', message: 'Nominee mobile is required' },
            { field: 'nominee_address_1', message: 'Nominee address is required' },
            { field: 'nominee_pincode', message: 'Nominee pincode is required' },
            { field: 'nominee_country', message: 'Nominee country is required' }
          ];

          requiredNomineeFields.forEach(({ field, message }) => {
            if (!nominee[field] || nominee[field].toString().trim() === '') {
              stepErrors[`${field}_${index}`] = message;
              hasBasicErrors = true;
            }
          });

          // Validate guardian for minors
          if (nominee.is_minor && !nominee.guardian_name) {
            stepErrors[`guardian_name_${index}`] = 'Guardian name is required for minor nominees';
            hasBasicErrors = true;
          }

          // Step 2: Only validate advanced fields if basic fields are filled
          if (nominee.nominee_name && nominee.nominee_relation && nominee.nominee_percentage) {
            const percentage = parseFloat(nominee.nominee_percentage);
            if (isNaN(percentage) || percentage <= 0 || percentage > 100) {
              stepErrors[`nominee_percentage_${index}`] = 'Percentage should be between 1-100';

            } else {
              totalPercentage += percentage;
            }

            // Optional field validations (only validate format if provided)
            if (nominee.nominee_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nominee.nominee_email)) {
              stepErrors[`nominee_email_${index}`] = 'Invalid email format';
            }

            if (nominee.nominee_mobile && !/^[6-9]\d{9}$/.test(nominee.nominee_mobile.toString().trim())) {
              stepErrors[`nominee_mobile_${index}`] = 'Invalid mobile number';
            }
          }
        });

        // Validate total percentage equals 100% (only if no basic errors)
        if (!hasBasicErrors) {
          if (Math.abs(totalPercentage - 100) > 0.01) { // Allow small floating point differences
            stepErrors.total_percentage = `Total nominee percentage must equal 100%. Current total: ${totalPercentage}%`;
          }
        }
        
        break;
        default:
          break;
    }

    // Merge step errors with existing errors (to preserve other field errors)
    setErrors(prevErrors => ({
      ...prevErrors,
      ...stepErrors
    }));

    // Log and surface first error for UI debugging
    if (Object.keys(stepErrors).length > 0) {
      console.error(`Validation failed for step ${stepNumber}:`, stepErrors);
      const firstKey = Object.keys(stepErrors)[0];
      if (firstKey) {
        setSectionAlertMessage(stepErrors[firstKey]);
        setShowSectionAlert(true);
      }
    }

    return Object.keys(stepErrors).length === 0;
  };

  const proceedToNextStep = (currentStepNumber) => {
    const isValid = validateStepFields(currentStepNumber);

    if (isValid) {
      // Save current form as draft before moving to next step
      (async () => {
        try {
          const token = GetCookie('token');
          await Axios.post(`${REQUEST_BASE_URL}/ucc/save`, formData, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          setDraftSaved(true);
          setTimeout(() => setDraftSaved(false), 2500);
          console.log('Draft saved to server');
        } catch (error) {
          console.error('Error saving draft:', error);
        }
      })();

      // Mark current step as completed
      setCompletedSteps(prev => [...prev.filter(s => s !== currentStepNumber), currentStepNumber]);

      // Collapse current section and expand next (skip nominees & kyc for minors)
      let nextStep = currentStepNumber + 1;
      if (currentStepNumber === 3 && isMinor) {
        // mark nominees (4) and kyc (5) as completed to avoid blocking
        setCompletedSteps(prev => Array.from(new Set([...prev, 4, 5])));
        nextStep = 6; // jump to Other Details
      }
      if (nextStep <= 7) {
        setExpandedSections(prev => ({
          ...prev,
          [currentStepNumber]: false,
          [nextStep]: true
        }));
        setCurrentStep(nextStep);
      }
    }
  };

  const validateForm = () => {
    const formErrors = {};

    console.log('Validating form data:', formData);
    console.log('Current form data keys:', Object.keys(formData));

    // Client Details validation
    if (!formData.client_code) formErrors.client_code = 'Client code is required';
    if (!formData.tax_status) formErrors.tax_status = 'Tax status is required';
    // holding_nature is fixed to 'SI' (Single), no validation needed
    if (!formData.gender) formErrors.gender = 'Gender is required';
    if(!formData.mobile_declaration_flag) formErrors.mobile_declaration_flag = 'Mobile declaration is required';
    if(!formData.email_declaration_flag) formErrors.email_declaration_flag = 'Email declaration is required';

    if (!formData.primary_holder_first_name) formErrors.primary_holder_first_name = 'First name is required';
    if (!formData.primary_holder_last_name) formErrors.primary_holder_last_name = 'Last name is required';
    if (!formData.primary_holder_dob_incorporation) formErrors.primary_holder_dob_incorporation = 'Date of birth is required';
    if (!formData.primary_holder_pan) formErrors.primary_holder_pan = 'PAN is required';
    if (!formData.occupation_code) formErrors.occupation_code = 'Occupation is required';

    // PAN validation
    if (formData.primary_holder_pan && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.primary_holder_pan)) {
      formErrors.primary_holder_pan = 'Invalid PAN format (e.g., ABCDE1234F)';
    }



    // Bank Details validation
    if (!formData.bank_accounts[0]?.account_type) formErrors.account_type_1 = 'Account type is required';
    if (!formData.bank_accounts[0]?.account_no) formErrors.account_no_1 = 'Account number is required';
    if (!formData.bank_accounts[0]?.neft_ifsc_code) formErrors.ifsc_code_1 = 'IFSC code is required';

    // IFSC validation
    if (formData.bank_accounts[0]?.neft_ifsc_code && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.bank_accounts[0].neft_ifsc_code)) {
      formErrors.ifsc_code_1 = 'Invalid IFSC format (e.g., SBIN0000123)';
    }

    // Address Details validation
    if (!formData.address_1) formErrors.address_1 = 'Address is required';
    if (!formData.city) formErrors.city = 'City is required';
    if (!formData.pin_code) formErrors.pin_code = 'Pin code is required';
    
    // State is required for Individual clients
    if (!formData.state) {
      formErrors.state = 'State is required';
    }
    
    if (!formData.country) formErrors.country = 'Country is required';
    if (!formData.email) formErrors.email = 'Email is required';
    if (!formData.mobile_no) formErrors.mobile_no = 'Mobile number is required';

    // If primary holder is minor, require guardian details
    if (isMinor) {
      if (!formData.guardian_first_name || formData.guardian_first_name.trim() === '') {
        formErrors.guardian_first_name = 'Guardian first name is required for minors';
      }
      if (!formData.guardian_last_name || formData.guardian_last_name.trim() === '') {
        formErrors.guardian_last_name = 'Guardian last name is required for minors';
      }
      if (!formData.guardian_dob) {
        formErrors.guardian_dob = 'Guardian DOB is required for minors';
      }
      if (!formData.guardian_pan) {
        formErrors.guardian_pan = 'Guardian PAN is required for minors';
      } else if (formData.guardian_pan && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.guardian_pan)) {
        formErrors.guardian_pan = 'Invalid guardian PAN format (e.g., ABCDE1234F)';
      }
      if (!formData.guardian_relation || formData.guardian_relation.trim() === '') {
        formErrors.guardian_relation = 'Guardian relation is required for minors';
      }
      // Guardian DOB cannot be in the future
      if (formData.guardian_dob) {
        try {
          const gDob = new Date(formData.guardian_dob);
          const now = new Date();
          if (gDob > now) {
            formErrors.guardian_dob = 'Guardian DOB cannot be a future date';
          }
        } catch (e) {
          // ignore parsing errors
        }
      }
    }

    // Email validation
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      formErrors.email = 'Invalid email format';
    }

    // Mobile validation
    if (formData.mobile_no && !/^[6-9]\d{9}$/.test(formData.mobile_no)) {
      formErrors.mobile_no = 'Invalid mobile number ';
    }

    // Primary DOB cannot be in the future
    if (formData.primary_holder_dob_incorporation) {
      try {
        const pd = new Date(formData.primary_holder_dob_incorporation);
        const now = new Date();
        if (pd > now) {
          formErrors.primary_holder_dob_incorporation = 'Date of birth cannot be a future date';
        }
      } catch (e) {
        // ignore parse errors
      }
    }

    // Pin code validation
    if (formData.pin_code && !/^[1-9][0-9]{5}$/.test(formData.pin_code)) {
      formErrors.pin_code = 'Invalid pin code (6 digits)';
    }

    // Other Details validation

    console.log('Validation errors found:', formErrors);
    console.log('Number of errors:', Object.keys(formErrors).length);

    setErrors(formErrors);
    return Object.keys(formErrors).length === 0;
  };

  const transformDataForAPI = () => {
    const apiData = {
      reg_details: [{
        client_code: formData.client_code,
        primary_holder_first_name: formData.primary_holder_first_name,
        primary_holder_middle_name: formData.primary_holder_middle_name || '',
        primary_holder_last_name: formData.primary_holder_last_name,
  // Tax status code: '02' for Minor, '01' for Individual adult
  tax_status: isMinor ? '02' : '01',
        gender: formData.gender,
        relation: formData.relation,
        primary_holder_dob_incorporation: formatDateForAPI(formData.primary_holder_dob_incorporation),
        occupation_code: formData.occupation_code,
        holding_nature: formData.holding_nature,

        // Secondary/Third holders
        second_holder_first_name: formData.second_holder_first_name || '',
        second_holder_middle_name: formData.second_holder_middle_name || '',
        second_holder_last_name: formData.second_holder_last_name || '',
        third_holder_first_name: formData.third_holder_first_name || '',
        third_holder_middle_name: formData.third_holder_middle_name || '',
        third_holder_last_name: formData.third_holder_last_name || '',

  // PAN details
        primary_holder_pan_exempt: 'N',
        primary_holder_pan: formData.primary_holder_pan,
        second_holder_pan_exempt: '',
        third_holder_pan_exempt: '',
        guardian_pan_exempt: '',
        second_holder_pan: '',
        third_holder_pan: '',
  guardian_pan: formData.guardian_pan || '',
  // Primary guardian name/details (for minors)
  guardian_first_name: formData.guardian_first_name || '',
  guardian_middle_name: formData.guardian_middle_name || '',
  guardian_last_name: formData.guardian_last_name || '',
  guardian_relation: formData.guardian_relation || '',
  guardian_dob: formData.guardian_dob ? formatDateForAPI(formData.guardian_dob) : '',

        // Client type and depository
        client_type: formData.client_type === 'D' ? 'D' : 'P',
        pms: 'N',
        default_dp: formData.client_type === 'D' ? 'CDSL' : 'PHYS',
        cdsl_dpid: formData.client_type === 'D' ? '12345678' : '',
        cdslcltid: formData.client_type === 'D' ? '1234567890123456' : '',
        cmbp_id: '',
        nsdldpid: '',
        nsdlcltid: '',

        // Bank details - dynamically map all bank accounts
        account_type_1: formData.bank_accounts[0]?.account_type || '',
        account_no_1: formData.bank_accounts[0]?.account_no || '',
        micr_no_1: formData.bank_accounts[0]?.micr_no || '',
        ifsc_code_1: formData.bank_accounts[0]?.neft_ifsc_code || '',
        default_bank_flag_1: formData.bank_accounts[0]?.default_bank ? 'Y' : 'N',

        account_type_2: formData.bank_accounts[1]?.account_type || '',
        account_no_2: formData.bank_accounts[1]?.account_no || '',
        micr_no_2: formData.bank_accounts[1]?.micr_no || '',
        ifsc_code_2: formData.bank_accounts[1]?.neft_ifsc_code || '',
  default_bank_flag_2: formData.bank_accounts[1]?.default_bank ? 'Y' : 'N',

        account_type_3: formData.bank_accounts[2]?.account_type || '',
        account_no_3: formData.bank_accounts[2]?.account_no || '',
        micr_no_3: formData.bank_accounts[2]?.micr_no || '',
        ifsc_code_3: formData.bank_accounts[2]?.neft_ifsc_code || '',
  default_bank_flag_3: formData.bank_accounts[2]?.default_bank ? 'Y' : 'N',

        account_type_4: formData.bank_accounts[3]?.account_type || '',
        account_no_4: formData.bank_accounts[3]?.account_no || '',
        micr_no_4: formData.bank_accounts[3]?.micr_no || '',
        ifsc_code_4: formData.bank_accounts[3]?.neft_ifsc_code || '',
  default_bank_flag_4: formData.bank_accounts[3]?.default_bank ? 'Y' : 'N',

        account_type_5: formData.bank_accounts[4]?.account_type || '',
        account_no_5: formData.bank_accounts[4]?.account_no || '',
        micr_no_5: formData.bank_accounts[4]?.micr_no || '',
        ifsc_code_5: formData.bank_accounts[4]?.neft_ifsc_code || '',
  default_bank_flag_5: formData.bank_accounts[4]?.default_bank ? 'Y' : 'N',

        // Payment details
        div_pay_mode: '02',

        // Address
        address_1: formData.address_1,
        address_2: formData.address_2 || '',
        address_3: formData.address_3 || '',
        city: formData.city,
        state: getStateCode(formData.state),
        pincode: formData.pin_code,
        country: formData.country,
        resi_phone: formData.residence_phone || '',
        resi_fax: '',
        office_phone: formData.office_phone || '',
        office_fax: formData.office_fax || '',
        email: formData.email,
        communication_mode: 'E',

        // Foreign address (empty for Indian residents)
        foreign_address_1: '',
        foreign_address_2: '',
        foreign_address_3: '',
        foreign_address_city: '',
        foreign_address_pincode: '',
        foreign_address_state: '',
        foreign_address_country: '',
        foreign_address_resi_phone: '',
        foreign_address_fax: '',
        foreign_address_off_phone: '',
        foreign_address_off_fax: '',

        // Mobile and declarations
        indian_mobile_no: formData.mobile_no,
        mobile_declaration_flag: formData.mobile_declaration_flag || '',
        email_declaration_flag: formData.email_declaration_flag || '',

        // Second/Third holder contact details
        second_holder_email: formData.second_holder_email || '',
        second_holder_email_declaration: formData.second_holder_email_declaration || '',
        second_holder_mobile: formData.second_holder_mobile || '',
        second_holder_mobile_declaration: formData.second_holder_mobile_declaration || '',
        third_holder_email: formData.third_holder_email || '',
        third_holder_email_declaration: formData.third_holder_email_declaration || '',
        third_holder_mobile: formData.third_holder_mobile || '',
        third_holder_mobile_declaration: formData.third_holder_mobile_declaration || '',

        // KYC details
        primary_holder_kyc_type: 'E', // Always eKYC
        primary_holder_ckyc_number: formData.kyc_number || '',
        second_holder_kyc_type: '',
        second_holder_ckyc_number: '',
        third_holder_kyc_type: '',
        third_holder_ckyc_number: '',
        guardian_kyc_type: '',
        guardian_ckyc_number: '',

        // KRA exempt references
        primary_holder_kra_exempt_ref_no: '',
        second_holder_kra_exempt_ref_no: '',
        third_holder_kra_exempt_ref_no: '',
        guardian_exempt_ref_no: '',

        // Other details
        aadhaar_updated:'Y',
        mapin_id: formData.mapin_id || '',
        paperless_flag: 'Z',
        lei_no: formData.lei_no || '',
        lei_validity: formData.lei_validity ? formatDateForAPI(formData.lei_validity) : '',

        // Nomination
        nomination_opt: isMinor ? 'N' : 'Y',
        nomination_authentication: 'O',
        
        // Nominee 1 (only if exists)
        ...(formData.nominees[0] && {
          nominee_1_name: formData.nominees[0].nominee_name || '',
          nominee_1_relationship: formData.nominees[0].nominee_relation ,
          nominee_1_applicable: formData.nominees[0].nominee_percentage || '0',
          nominee_1_minor_flag: formData.nominees[0].is_minor ? 'Y' : 'N',
          nominee_1_dob: formData.nominees[0].nominee_dob ? formatDateForAPI(formData.nominees[0].nominee_dob) : '',
          nominee_1_guardian: formData.nominees[0].guardian_name || '',
          nominee_1_guardian_pan: formData.nominees[0].guardian_pan || '',
          nominee_1_identity_type: getIdentityTypeCode(formData.nominees[0].nominee_identity_type) || '1',
          nominee_1_identity_number: formData.nominees[0].nominee_identity_number || '',
          nominee_1_email: formData.nominees[0].nominee_email || '',
          nominee_1_mobile: formData.nominees[0].nominee_mobile || '',
          nominee_1_address1: formData.nominees[0].nominee_address_1 || '',
          nominee_1_address2: formData.nominees[0].nominee_address_2 || '',
          nominee_1_address3: formData.nominees[0].nominee_address_3 || '',
          nominee_1_city: formData.nominees[0].nominee_city || '',
          nominee_1_pin: formData.nominees[0].nominee_pincode || '',
          nominee_1_country: formData.nominees[0].nominee_country || '',
        }),

        // Nominee 2 (only if exists)
        ...(formData.nominees[1] && {
          nominee_2_name: formData.nominees[1].nominee_name || '',
          nominee_2_relationship: formData.nominees[1].nominee_relation,
          nominee_2_applicable: formData.nominees[1].nominee_percentage || '0',
          nominee_2_dob: formData.nominees[1].nominee_dob ? formatDateForAPI(formData.nominees[1].nominee_dob) : '',
          nominee_2_minor_flag: formData.nominees[1].is_minor ? 'Y' : 'N',
          nominee_2_guardian: formData.nominees[1].guardian_name || '',
          nominee_2_guardian_pan: '',
          nominee_2_identity_type: getIdentityTypeCode(formData.nominees[1].nominee_identity_type) || '1',
          nominee_2_identity_number: formData.nominees[1].nominee_identity_number || '',
          nominee_2_email: formData.nominees[1].nominee_email || '',
          nominee_2_mobile: formData.nominees[1].nominee_mobile || '',
          nominee_2_address1: formData.nominees[1].nominee_address_1 || '',
          nominee_2_address2: formData.nominees[1].nominee_address_2 || '',
          nominee_2_address3: formData.nominees[1].nominee_address_3 || '',
          nominee_2_city: formData.nominees[1].nominee_city || '',
          nominee_2_pin: formData.nominees[1].nominee_pincode || '',
          nominee_2_country: formData.nominees[1].nominee_country || '',
        }),

        // Nominee 3 (only if exists)
        ...(formData.nominees[2] && {
          nominee_3_name: formData.nominees[2].nominee_name || '',
          nominee_3_relationship: formData.nominees[0].nominee_relation,
          nominee_3_applicable: formData.nominees[2].nominee_percentage || '0',
          nominee_3_dob: formData.nominees[2].nominee_dob ? formatDateForAPI(formData.nominees[2].nominee_dob) : '',
          nominee_3_minor_flag: formData.nominees[2].is_minor ? 'Y' : 'N',
          nominee_3_guardian: formData.nominees[2].guardian_name || '',
          nominee_3_guardian_pan: formData.nominees[2].guardian_pan || '',
          nominee_3_identity_type: getIdentityTypeCode(formData.nominees[2].nominee_identity_type) || '1',
          nominee_3_identity_number: formData.nominees[2].nominee_identity_number || '',
          nominee_3_email: formData.nominees[2].nominee_email || '',
          nominee_3_mobile: formData.nominees[2].nominee_mobile || '',
          nominee_3_address1: formData.nominees[2].nominee_address_1 || '',
          nominee_3_address2: formData.nominees[2].nominee_address_2 || '',
          nominee_3_address3: formData.nominees[2].nominee_address_3 || '',
          nominee_3_city: formData.nominees[2].nominee_city || '',
          nominee_3_pin: formData.nominees[2].nominee_pincode || '',
          nominee_3_country: formData.nominees[2].nominee_country || '',
        }),
        nominee_soa: formData.nominee_soa === 'Yes' ? 'Y' : 'N',

        primary_holder_exempt_category: '',
        second_holder_exempt_category: '',
        third_holder_exempt_category: '',
        guardian_exempt_category: ''
      }]
    };

    return apiData;
  };

  const formatDateForAPI = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const getStateCode = (stateName) => {
    if (!stateName) return '';
    const stateOption = stateOptions.find(opt => opt.label === stateName || opt.value === stateName);
    return stateOption ? stateOption.value : stateName;
  };

  const getIdentityTypeCode = (identityType) => {
    if (!identityType) return '1';
    const identityMap = {
      'PAN': '1',
      'Aadhaar': '2', 
      'Passport': '3',
      'Driving License': '4',
      'Voter ID': '5'
    };
    return identityMap[identityType] || '1';
  };

  const getRelationshipCode = (relationship) => {
    if (!relationship) return '01';
    const relationshipMap = {
      'Son': '01',
      'Daughter': '02',
      'Spouse': '03',
      'Father': '04',
      'Mother': '05',
      'Brother': '06',
      'Sister': '07',
      'Other': '08'
    };
    return relationshipMap[relationship] || '01';
  };

  const handleSubmit = async () => {
    const isValid = validateForm();

    if (!isValid) {
      console.log('Form validation failed - validation returned false');
      // Wait a bit for state to update, then log errors
      setTimeout(() => {
        console.log('Updated errors state:', errors);
      }, 100);
      return;
    }
    console.log('Form validation passed - proceeding with submission...');

    setIsLoading(true);
    setSubmitStatus(null);

    try {
      const token = GetCookie('token');

      console.log('Submitting UCC Registration:', formData);

      // Transform data to NSE format
      const nsePayload = transformDataForAPI();
      console.log('Sending NSE payload to backend:', nsePayload);

      const response = await Axios.post(
        `${REQUEST_BASE_URL}/ucc/submit`,
        nsePayload,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        setSubmitStatus({
          type: 'success',
          message: 'UCC Registration submitted successfully!',
          data: {
            registration_id: response.data.data.registration_id,
            status: response.data.data.status,
            submitted_at: response.data.data.submitted_at,
            nse_status: response.data.data.nse_status,
            s3_location: response.data.data.s3_location
          }
        });
        console.log('UCC Registration Success:', response.data);

        // // Send activation request after successful UCC registration
        // if (SendActivationRequest) {
        //   setTimeout(async () => {
        //     const activationSuccess = await SendActivationRequest();
        //     if (activationSuccess && ToggleTrigger) {
        //       // Only trigger if activation was successful
        //       ToggleTrigger();
        //     }
        //   }, 2000); // Wait 2 seconds to show success message
        // } else if (ToggleTrigger && vertical) {
        //   // Fallback to old behavior if SendActivationRequest not provided
        //   setTimeout(() => {
        //     ToggleTrigger();
        //   }, 2000);
        // }
      } else {
        setSubmitStatus({
          type: 'error',
          message: response.data.message || 'Registration failed'
        });
      }
    } catch (error) {
      console.error('UCC Registration Error:', error);

      let errorMessage = 'Failed to submit UCC registration';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.errors) {
        errorMessage = error.response.data.errors.join(', ');
      } else if (error.message) {
        errorMessage = error.message;
      }

      setSubmitStatus({
        type: 'error',
        message: errorMessage
      });
    } finally {
      setIsLoading(false);
    }
  };


  const renderPreForm = () => (
    <div className="ucc-section">
      <div className="ucc-section-header active">
        <h3>Client Registration</h3>
      </div>
      <div className="ucc-form-grid">
        <div className="ucc-form-group">
          <label>Client Code *</label>
          <input
            type="text"
            name="client_code"
            value={formData.client_code}
            onChange={handleInputChange}
            placeholder="Please enter client code"
            className={errors.client_code ? 'error' : ''}
            disabled={isLoadingUserData}
          />
          {errors.client_code && <span className="error-text">{errors.client_code}</span>}
        </div>

        <div className="ucc-form-group">
          <label>Tax Status *</label>
          <CustomSelect
            title="Select Tax Status"
            options={[
              { value: 'INDIVIDUAL', label: 'Individual' },
              { value: 'NRI', label: 'NRI' },
              { value: 'HUF', label: 'HUF' },
              { value: 'COMPANY', label: 'Company' },
              { value: 'PARTNERSHIP', label: 'Partnership' },
            ].map(opt => opt.label)}
            defaultIndex={formData.tax_status
              ? [
                { value: 'INDIVIDUAL', label: 'Individual' },
                { value: 'NRI', label: 'NRI' },
                { value: 'HUF', label: 'HUF' },
                { value: 'COMPANY', label: 'Company' },
                { value: 'PARTNERSHIP', label: 'Partnership' },
              ].findIndex((opt) => opt.value === formData.tax_status)
              : -1}
            value={formData.tax_status}
            onTypeChange={(selectedLabel) => {
              const taxStatusOptions = [
                { value: 'INDIVIDUAL', label: 'Individual' },
                { value: 'NRI', label: 'NRI' },
                { value: 'HUF', label: 'HUF' },
                { value: 'COMPANY', label: 'Company' },
                { value: 'PARTNERSHIP', label: 'Partnership' },
              ];
              const selected = taxStatusOptions.find(opt => opt.label === selectedLabel);
              handleTaxStatusChange(selected?.value);
            }}
            className={errors.tax_status ? 'error' : ''}
            disabled={isLoadingUserData}
          />
          {errors.tax_status && <span className="error-text">{errors.tax_status}</span>}
        </div>
      </div>

      {formData.tax_status && !['NRI', 'INDIVIDUAL'].includes(formData.tax_status) && (
        <div className="info-message">
          <p>Please select "Individual" or "NRI" to continue with the registration form.</p>
        </div>
      )}

      {formData.tax_status && ['NRI', 'INDIVIDUAL'].includes(formData.tax_status) && (
        <div className="section-actions">
          <CustomIconButton
            title="Next"
            onClick={() => {
              setShowPreForm(false);
              setShowMainForm(true);
            }}
            icon={<ArrowRight2 size={20} color={COLOR_VARS["SWIFT_COLOR6"]} />}
          />
        </div>
      )}
    </div>
  );

  const renderClientDetails = () => (
    <div className="ucc-section">
      <div
        className={`ucc-section-header ${expandedSections[1] ? 'active' : ''} ${completedSteps.includes(1) ? 'completed' : ''}`}
        onClick={() => toggleSection(1)}
      >
        <h3>Client Details</h3>
        <button type="button" className="collapse-btn">
          {expandedSections[1] ?
            <ArrowDown2Bold color="var(--mf-black)" size="16" /> :
            <ArrowRight2Bold color="var(--mf-black)" size="16" />
          }
        </button>
      </div>
      {expandedSections[1] && (
        <>
          <div className="ucc-form-grid">
            <div className="ucc-form-group">
              <label>Client Code *</label>
              <input
                type="text"
                name="client_code"
                value={formData.client_code}
                onChange={handleInputChange}
                style={{ cursor: 'not-allowed'}}
                placeholder="Please enter client code"
                className={errors.client_code ? 'error' : ''}
                required
              />
            </div>

            <div className="ucc-form-group">
              <label>Tax Status *</label>
              <input
                type="text"
                value={isMinor?'MINOR':'INDIVIDUAL'}
                readOnly
                className="ucc-input readonly-input"
                style={{ cursor: 'not-allowed'}}
              />
            </div>


            <div className="ucc-form-group">
              <label>Holding Nature *</label>
              <input
                type="text"
                value="SINGLE"
                readOnly
                className="ucc-input readonly-input"
                style={{ cursor: 'not-allowed' }}
              />
              {errors.holding_nature && <div className="error-text">{errors.holding_nature}</div>}
            </div>

            <div className="ucc-form-group">
              <label>Gender *</label>
              <CustomSelect
                title="Select Gender"
                options={genderOptions.map(opt => opt.label)}
                defaultIndex={formData.gender
                  ? genderOptions.findIndex((opt) => opt.value === formData.gender)
                  : -1}
                value={formData.gender}
                onTypeChange={(selectedLabel) => {
                  const selected = genderOptions.find(opt => opt.label === selectedLabel);
                  handleSelectChange('gender')(selected?.value);
                }}
              />
              {errors.gender && <div className="error-text">{errors.gender}</div>}
            </div>

            <div className="ucc-form-group">
              <label>Primary Holder First Name *</label>
              <input
                type="text"
                name="primary_holder_first_name"
                value={formData.primary_holder_first_name}
                onChange={handleInputChange}
                placeholder="Primary Holder First Name"
                className={errors.primary_holder_first_name ? 'error' : ''}
                required
              />
              {errors.primary_holder_first_name && <div className="error-text">{errors.primary_holder_first_name}</div>}
            </div>

            <div className="ucc-form-group">
              <label>Primary Holder Middle Name</label>
              <input
                type="text"
                name="primary_holder_middle_name"
                value={formData.primary_holder_middle_name}
                onChange={handleInputChange}
                placeholder="Primary Holder Middle Name"
              />
            </div>

            <div className="ucc-form-group">
              <label>Primary Holder Last Name *</label>
              <input
                type="text"
                name="primary_holder_last_name"
                value={formData.primary_holder_last_name}
                onChange={handleInputChange}
                placeholder="Primary Holder Last Name"
                className={errors.primary_holder_last_name ? 'error' : ''}
                required
              />
              {errors.primary_holder_last_name && <div className="error-text">{errors.primary_holder_last_name}</div>}
            </div>

            <div className="ucc-form-group">
              <label>Primary Holder DOB/Incorporation *</label>
              <input
                type="date"
                name="primary_holder_dob_incorporation"
                value={formData.primary_holder_dob_incorporation}
                onChange={handleInputChange}
                max={todayStr}
                className={errors.primary_holder_dob_incorporation ? 'error' : ''}
                required
              />
              {errors.primary_holder_dob_incorporation && <div className="error-text">{errors.primary_holder_dob_incorporation}</div>}
            </div>

           

            <div className="ucc-form-group">
              <label>Primary Holder PAN *</label>
              <input
                type="text"
                name="primary_holder_pan"
                value={formData.primary_holder_pan}
                onChange={handleInputChange}
                placeholder="ABCDE1234F"
                maxLength="10"
                className={errors.primary_holder_pan ? 'error' : ''}
                 style={{ cursor: 'not-allowed' }}
                required
              />
              {errors.primary_holder_pan && <div className="error-text">{errors.primary_holder_pan}</div>}
            </div>

            <div className="ucc-form-group">
              <label>Occupation *</label>
              <CustomSelect
                title="Select Occupation"
                options={occupationOptions.map(opt => opt.label)}
                defaultIndex={formData.occupation_code
                  ? occupationOptions.findIndex((opt) => opt.value === formData.occupation_code)
                  : -1}
                value={formData.occupation_code}
                onTypeChange={(selectedLabel) => {
                  const selected = occupationOptions.find(opt => opt.label === selectedLabel);
                  handleSelectChange('occupation_code')(selected?.value);
                }}
              />
              
              {errors.occupation_code && <div className="error-text">{errors.occupation_code}</div>}
            </div>
            
          </div>
            {isMinor && (
            <>
              <div className="info-message">
                <p>Guardian Information Required</p>
              </div>
             

              <div className="ucc-form-grid">
               <div className="ucc-form-group">
                  <label>Guardian Relation *</label>
                  <CustomSelect
                    title="Select Guardian Relation"
                    options={relationOptions.map(opt => opt.label)}
                    defaultIndex={formData.guardian_relation
                      ? relationOptions.findIndex((opt) => opt.value === formData.guardian_relation)
                      : -1}
                    value={formData.guardian_relation}
                    onTypeChange={(selectedLabel) => {
                      const selected = relationOptions.find(opt => opt.label === selectedLabel);
                      handleSelectChange('guardian_relation')(selected?.value);
                    }}
                  />
                  {errors.guardian_relation && <div className="error-text">{errors.guardian_relation}</div>}
                
              </div>
                <div className="ucc-form-group">
                  <label>Guardian First Name *</label>
                  <input
                    type="text"
                    name="guardian_first_name"
                    value={formData.guardian_first_name}
                    onChange={handleInputChange}
                    placeholder="Guardian First Name"
                    className={errors.guardian_first_name ? 'error' : ''}
                    required
                  />
                  {errors.guardian_first_name && <div className="error-text">{errors.guardian_first_name}</div>}
                </div>

                <div className="ucc-form-group">
                  <label>Guardian Middle Name</label>
                  <input
                    type="text"
                    name="guardian_middle_name"
                    value={formData.guardian_middle_name}
                    onChange={handleInputChange}
                    placeholder="Guardian Middle Name"
                  />
                </div>

                <div className="ucc-form-group">
                  <label>Guardian Last Name *</label>
                  <input
                    type="text"
                    name="guardian_last_name"
                    value={formData.guardian_last_name}
                    onChange={handleInputChange}
                    placeholder="Guardian Last Name"
                    className={errors.guardian_last_name ? 'error' : ''}
                    required
                  />
                  {errors.guardian_last_name && <div className="error-text">{errors.guardian_last_name}</div>}
                </div>

                <div className="ucc-form-group">
                  <label>Guardian PAN *</label>
                  <input
                    type="text"
                    name="guardian_pan"
                    value={formData.guardian_pan}
                    onChange={handleInputChange}
                    placeholder="Guardian PAN (e.g., ABCDE1234F)"
                    maxLength="10"
                    className={errors.guardian_pan ? 'error' : ''}
                    required
                  />
                  {errors.guardian_pan && <div className="error-text">{errors.guardian_pan}</div>}
                </div>
                <div className="ucc-form-group">  
                  <label>Guardian DOB *</label>
                  <input
                    type="date"
                    name="guardian_dob"
                    value={formData.guardian_dob}
                    onChange={handleInputChange}
                    max={todayStr}
                    className={errors.guardian_dob ? 'error' : ''}
                    required
                  />
                  {errors.guardian_dob && <div className="error-text">{errors.guardian_dob}</div>}
                </div>
              </div>
            </>
          )}
          <div className="section-actions">
            <CustomIconButton
              title="Next"
              onClick={() => proceedToNextStep(1)}
              icon={<ArrowRight2 size={20} color={COLOR_VARS["SWIFT_COLOR6"]} />}
            />
          </div>
        </>
      )}
    </div>
  );


  const renderBankDetails = () => (
    <div className="ucc-section">
      <div
        className={`ucc-section-header ${expandedSections[2] ? 'active' : ''} ${completedSteps.includes(2) ? 'completed' : ''}`}
        onClick={() => toggleSection(2)}
      >
        <h3>Bank Details</h3>
        <button type="button" className="collapse-btn">
          {expandedSections[2] ?
            <ArrowDown2Bold color="var(--mf-black)" size={16} /> :
            <ArrowRight2Bold color="var(--mf-black)" size={16} />
          }
        </button>
      </div>
      {expandedSections[2] && (
        <>
 {/* Add Bank Account Button - positioned on the right */}
            <div className="add-bank-account-container">
              {formData.bank_accounts.length < 5 && (
                <CustomIconButton
                  title="Add Bank Account"
                  onClick={addBankAccount}
                  icon={<Add size={20} color={COLOR_VARS["SWIFT_COLOR6"]} />}
                />
              )}
            </div>
          <div className="bank-accounts-table">
          
            <table>
              <thead>
                <tr>
                  <th>Account Type</th>
                  <th>NEFT/IFSC Code</th>
                  <th>MICR No</th>
                  <th>Bank Name</th>
                  <th>Account No</th>
                  <th>Default Bank</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {formData.bank_accounts.map((account, index) => (
                  <tr key={`bank-account-${account.id || index}`}>
                    <td>
                      <CustomSelect
                        key={`account-type-${account.id || index}-${account.account_type || 'empty'}`}
                        title="Select"
                        options={[
                          { label: "Savings", value: "SB" },
                          { label: "Current", value: "CB" },
                        ].map(opt => opt.label)}
                        defaultIndex={account.account_type
                          ? [
                            { label: "Savings", value: "SB" },
                            { label: "Current", value: "CB" },
                          ].findIndex((opt) => opt.value === account.account_type)
                          : -1}
                        value={account.account_type}
                        onTypeChange={(selectedLabel) => {
                          const accountTypeOptions = [
                            { label: "Savings", value: "SB" },
                            { label: "Current", value: "CB" },
                          ];
                          const selected = accountTypeOptions.find(opt => opt.label === selectedLabel);
                          handleBankAccountChange(index, 'account_type', selected?.value);
                        }}
                      />
                      {errors.account_type_1 && <div className="error-text">{errors.account_type_1}</div>}
                    </td>
                    <td>
                      <input
                        type="text"
                        value={account.neft_ifsc_code}
                        onChange={(e) => handleBankAccountChange(index, 'neft_ifsc_code', e.target.value)}
                        placeholder="NEFT IFSC CODE"
                      />
                      {errors.ifsc_code_1 && <div className="error-text">{errors.ifsc_code_1}</div>}
                      {errors.bank_accounts && <div className="error-text">{errors.bank_accounts}</div>}
                    </td>
                    <td>
                      <input
                        type="text"
                        value={account.micr_no}
                        onChange={(e) => handleBankAccountChange(index, 'micr_no', e.target.value)}
                        placeholder="MICR No"
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        value={account.bank_name}
                        onChange={(e) => handleBankAccountChange(index, 'bank_name', e.target.value)}
                        placeholder="Bank Name"
                      />
                    </td>
                    
                    <td className="account-no-cell">
                      <input
                        type="text"
                        value={account.account_no}
                        onChange={(e) => handleBankAccountChange(index, 'account_no', e.target.value)}
                        placeholder="Account No"
                      />
                      {errors.account_no_1 && <div className="error-text">{errors.account_no_1}</div>}
                    </td>
                    <td>
                      <CustomCheckBox
                        width={20}
                        height={20}
                        isChecked={account.default_bank}
                        disabled={!account.account_type || !account.account_no || !account.neft_ifsc_code}
                        onChangeValue={() => {
                          // Only allow selection if account has essential fields filled
                          if (account.account_type && account.account_no && account.neft_ifsc_code) {
                            const updatedAccounts = formData.bank_accounts.map((acc, i) => ({
                              ...acc,
                              default_bank: i === index
                            }));
                            setFormData(prev => ({ ...prev, bank_accounts: updatedAccounts }));
                          }
                        }}
                        style={{
                          cursor: (!account.account_type || !account.account_no || !account.neft_ifsc_code)
                            ? 'not-allowed'
                            : 'pointer'
                        }}
                      />
                    </td>
                    <td>
                      {formData.bank_accounts.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeBankAccount(index)}
                          className='remove-bank-btn'
                        >
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Bank Account Errors - positioned right after table */}
            <div className="bank-errors-container">
              {errors.bank_accounts && <div className="error-text">{errors.bank_accounts}</div>}
              
              
              
            </div>

           
          </div>
         
          <div className="section-actions">
            <CustomIconButton
              title="Next"
              onClick={() => proceedToNextStep(2)}
              icon={<ArrowRight2 size={20} color={COLOR_VARS["SWIFT_COLOR6"]} />}
            />
          </div>
        </>
      )}
    </div>
  );

  const renderAddressDetails = () => (
    <div className="ucc-section">
      <div
        className={`ucc-section-header ${expandedSections[3] ? 'active' : ''} ${completedSteps.includes(3) ? 'completed' : ''}`}
        onClick={() => toggleSection(3)}
      >
        <h3>Address Details (India)</h3>
        <button type="button" className="collapse-btn">
          {expandedSections[3] ?
            <ArrowDown2Bold color="var(--mf-black)" size="16" /> :
            <ArrowRight2Bold color="var(--mf-black)" size="16" />
          }
        </button>
      </div>
      {expandedSections[3] && (
        <>
          <div className="ucc-form-grid">
            <div className="ucc-form-group">
              <label>Address 1 *</label>
              <input
                type="text"
                name="address_1"
                value={formData.address_1}
                onChange={handleInputChange}
                placeholder="Address 1"
                className={errors.address_1 ? 'error' : ''}
                required
              />
              {errors.address_1 && <div className="error-text">{errors.address_1}</div>}
            </div>

            <div className="ucc-form-group">
              <label>Address 2</label>
              <input
                type="text"
                name="address_2"
                value={formData.address_2}
                onChange={handleInputChange}
                placeholder="Address 2"
              />
            </div>

            <div className="ucc-form-group">
              <label>Address 3</label>
              <input
                type="text"
                name="address_3"
                value={formData.address_3}
                onChange={handleInputChange}
                placeholder="Address 3"
              />
            </div>

            <div className="ucc-form-group">
              <label>City *</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                placeholder="City"
                className={errors.city ? 'error' : ''}
                required
              />
              {errors.city && <div className="error-text">{errors.city}</div>}
            </div>

            <div className="ucc-form-group">
              <label>Pin Code *</label>
              <input
                type="text"
                name="pin_code"
                value={formData.pin_code}
                onChange={handleInputChange}
                placeholder="Pin Code"
                maxLength="6"
                className={errors.pin_code ? 'error' : ''}
                required
              />
              {errors.pin_code && <div className="error-text">{errors.pin_code}</div>}
            </div>

            <div className="ucc-form-group">
              <label>State {formData.tax_status !== 'NRI' ? '*' : ''}</label>
              {formData.tax_status === 'NRI' ? (
                <input
                  type="text"
                  value="Not Applicable for NRI"
                  readOnly
                  className="ucc-input readonly-input"
                  style={{ cursor: 'not-allowed' }}
                />
              ) : (
                <div className={errors.state ? 'error' : ''}>
                  <CustomSelect
                    title="Select State"
                    options={stateOptions.map(opt => opt.label)}
                    defaultIndex={formData.state
                      ? stateOptions.findIndex((opt) => opt.value === formData.state)
                      : -1}
                    value={formData.state}
                    onTypeChange={(selectedLabel) => {
                      const selected = stateOptions.find(opt => opt.label === selectedLabel);
                      handleSelectChange('state')(selected?.value);
                    }}
                  />
                </div>
              )}
              {errors.state && <div className="error-text">{errors.state}</div>}
            </div>

            <div className="ucc-form-group">
              <label>Country *</label>
              {formData.tax_status === 'NRI' ? (
                <div className={errors.country ? 'error' : ''}>
                  <CustomSelect
                    title="Select Country"
                    options={countryOptions.map(opt => opt.label)}
                    defaultIndex={formData.country
                      ? countryOptions.findIndex((opt) => opt.value === formData.country)
                      : -1}
                    value={formData.country}
                    onTypeChange={(selectedLabel) => {
                      const selected = countryOptions.find(opt => opt.label === selectedLabel);
                      handleSelectChange('country')(selected?.value);
                    }}
                  />
                </div>
              ) : (
                <input
                  type="text"
                  value="India"
                  readOnly
                  className="ucc-input readonly-input"
                  style={{ cursor: 'not-allowed' }}
                />
              )}
              {errors.country && <div className="error-text">{errors.country}</div>}
            </div>

            <div className="ucc-form-group">
              <label>Residence Phone</label>
              <input
                type="text"
                name="residence_phone"
                value={formData.residence_phone}
                onChange={handleInputChange}
                placeholder="Residence Phone"
              />
            </div>

            <div className="ucc-form-group">
              <label>Mobile *</label>
              <input
                type="text"
                name="mobile_no"
                value={formData.mobile_no}
                onChange={handleInputChange}
                placeholder="Mobile No"
                maxLength="10"
                className={errors.mobile_no ? 'error' : ''}
                required
              />
              {errors.mobile_no && <div className="error-text">{errors.mobile_no}</div>}
            </div>

            <div className="ucc-form-group">
              <label>Office Phone</label>
              <input
                type="text"
                name="office_phone"
                value={formData.office_phone}
                onChange={handleInputChange}
                placeholder="Office Phone"
              />
            </div>

            <div className="ucc-form-group">
              <label>Office Fax</label>
              <input
                type="text"
                name="office_fax"
                value={formData.office_fax}
                onChange={handleInputChange}
                placeholder="Office Fax"
              />
            </div>

            <div className="ucc-form-group">
              <label>Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Email"
                className={errors.email ? 'error' : ''}
                required
              />
              {errors.email && <div className="error-text">{errors.email}</div>}
            </div>
             <div className="ucc-form-group">
              <label>Mobile Declaration Flag *</label>
              <CustomSelect
                title="Select Flag"
                options={(mobileEmailDeclarationFlagOptions).map(opt => opt.label)}
                defaultIndex={formData.mobile_declaration_flag
                  ? mobileEmailDeclarationFlagOptions.findIndex((opt) => opt.value === formData.mobile_declaration_flag)
                  : -1}
                value={formData.mobile_declaration_flag}
                onTypeChange={(selectedLabel) => {
                  const selected = mobileEmailDeclarationFlagOptions.find(opt => opt.label === selectedLabel);
                  handleSelectChange('mobile_declaration_flag')(selected?.value);
                }}
              />
              {errors.mobile_declaration_flag && <div className="error-text">{errors.mobile_declaration_flag}</div>}
            </div>
              <div className="ucc-form-group">
              <label>Email Declaration Flag *</label>
              <CustomSelect
                title="Select Flag"
                options={mobileEmailDeclarationFlagOptions.map(opt => opt.label)}
                defaultIndex={formData.email_declaration_flag
                  ? mobileEmailDeclarationFlagOptions.findIndex((opt) => opt.value === formData.email_declaration_flag)
                  : -1}
                value={formData.email_declaration_flag}
                onTypeChange={(selectedLabel) => {
                  const selected = mobileEmailDeclarationFlagOptions.find(opt => opt.label === selectedLabel);
                  handleSelectChange('email_declaration_flag')(selected?.value);
                }}
              />
              {errors.email_declaration_flag && <div className="error-text">{errors.email_declaration_flag}</div>}
            </div>
          </div>
          
          <div className="section-actions">
            <CustomIconButton
              title="Next"
              onClick={() => proceedToNextStep(3)}
              icon={<ArrowRight2 size={20} color={COLOR_VARS["SWIFT_COLOR6"]} />}
            />
          </div>
        </>
      )}
    </div>
  );
 const renderNomineesDetails = () => {
  if (isMinor) return null;

  return (
    <div className="ucc-section">
      <div
        className={`ucc-section-header ${expandedSections[4] ? "active" : ""} ${
          completedSteps.includes(4) ? "completed" : ""
        }`}
        onClick={() => toggleSection(4)}
      >
        <h3>Nominees Details</h3>
        <button type="button" className="collapse-btn">
          {expandedSections[4] ? (
            <ArrowDown2Bold color="var(--mf-black)" size="16" />
          ) : (
            <ArrowRight2Bold color="var(--mf-black)" size="16" />
          )}
        </button>
      </div>

      {expandedSections[4] && (
        <>
          {formData.nomination_opt === "Yes" && (
            <div className="nominees-sections-container">
              {/* Desktop Table View */}
              {formData.nominees.length > 0 && !showNomineeForm && (
                <div className="nominees-table desktop-only">
                  <table>
                    <thead>
                      <tr>
                        <th>Sr. No</th>
                        <th>Name</th>
                        <th>Relationship</th>
                        <th>Percentage</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {formData.nominees.map((nominee, index) => (
                        <tr key={index}>
                          <td>{index + 1}</td>
                          <td>{nominee.nominee_name || '—'}</td>
                          <td>{
    nomineeRelationOptions.find(opt => opt.value === nominee.nominee_relation)
      ?.label 
  || '-'}</td>
                          <td>{nominee.nominee_percentage || '—'}%</td>
                          <td>
                            <button
                              title="Edit"
                              className="edit-nominee-btn"
                              onClick={() => editNominee(index)}
                            >Edit</button>
                            <button
                              title="Remove"
                              className="remove-nominee-btn"
                              onClick={() => removeNominee(index)}
                            >Remove</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Mobile Card View */}
              {formData.nominees.length > 0 && !showNomineeForm && (
                <div className="nominees-cards mobile-only">
                  {formData.nominees.map((nominee, index) => (
                    <div key={index} className="nominee-card">
                      <div className="nominee-card-header">
                        <strong>Name:</strong>{' '}
                          {nominee.nominee_name || 'Unnamed Nominee'}
                     
                      </div>
                      <div className="nominee-card-body">
                        <p>
                          <strong>Relationship:</strong>{' '}
                           {
    nomineeRelationOptions.find(opt => opt.value === nominee.nominee_relation)
      ?.label || '-'
  }
                        </p>
                        <p>
                          <strong>Percentage:</strong>{' '}
                          {nominee.nominee_percentage || '—'}%
                        </p>
                        <p>
                          <strong>Identity:</strong>{' '}
                          {nominee.nominee_identity_type || '—'} (
                          {nominee.nominee_identity_number || '—'})
                        </p>
                        <p>
                          <strong>DOB:</strong> {nominee.nominee_dob || '—'}
                        </p>
                        <p>
                          <strong>Email:</strong> {nominee.nominee_email || '—'}
                        </p>
                        <p>
                          <strong>Mobile:</strong> {nominee.nominee_mobile || '—'}
                        </p>
                       
                      </div>
                      <div className="nominee-card-actions">
                        <button
                          title="Edit"
                          onClick={() => editNominee(index)}
                          className="edit-nominee-btn"
                        >Edit</button>
                        <button
                          title="Remove"
                          onClick={() => removeNominee(index)}
                          className="remove-nominee-btn"
                        >Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Show Add Nominee button when form is not visible */}
              {!showNomineeForm &&
                formData.nominees.length < 3 &&
                getTotalPercentage() < 100 && (
                  <div className="add-nominee-container">
                    <CustomIconButton
                      title={`Add ${
                        formData.nominees.length === 0
                          ? "1st"
                          : formData.nominees.length === 1
                          ? "2nd"
                          : "3rd"
                      } Nominee`}
                      onClick={showAddNomineeForm}
                      icon={
                        <Add
                          size={20}
                          color={COLOR_VARS["SWIFT_COLOR6"]}
                        />
                      }
                    />
                  </div>
                )}

              {/* Show the nominee form when showNomineeForm is true */}
              {showNomineeForm && (
                <div className="nominee-detail-section">
                  <div className="nominee-section-header">
                    <h4>
                      {editingNomineeIndex !== null
                        ? `Edit ${
                            editingNomineeIndex === 0
                              ? "1st"
                              : editingNomineeIndex === 1
                              ? "2nd"
                              : "3rd"
                          } Nominee`
                        : `Add ${
                            formData.nominees.length === 0
                              ? "1st"
                              : formData.nominees.length === 1
                              ? "2nd"
                              : "3rd"
                          } Nominee`}
                    </h4>
                  </div>

                  <div className="ucc-form-grid">
                    {/* Nominee Name */}
                    <div className="ucc-form-group">
                      <label>Nominee Name *</label>
                      <input
                        type="text"
                        value={currentNomineeForm.nominee_name}
                        onChange={(e) =>
                          handleCurrentNomineeChange(
                            "nominee_name",
                            e.target.value
                          )
                        }
                        placeholder="Nominee Name"
                        className={
                          errors.current_nominee_name ? "error" : ""
                        }
                      />
                      {errors.current_nominee_name && (
                        <div className="error-text">
                          {errors.current_nominee_name}
                        </div>
                      )}
                    </div>

                    {/* Relationship */}
                    <div className="ucc-form-group">
                      <label>Nominee Relation</label>
                      <CustomSelect
                        title="Select Nominee Relation"
                        options={nomineeRelationOptions.map(
                          (opt) => opt.label
                        )}
                        value={currentNomineeForm.nominee_relation}
                        defaultIndex={
                          currentNomineeForm.nominee_relation
                            ? nomineeRelationOptions.findIndex(
                                (opt) =>
                                  opt.value ===
                                  currentNomineeForm.nominee_relation
                              )
                            : -1
                        }
                        onTypeChange={(selectedLabel) => {
                          const selected =
                            nomineeRelationOptions.find(
                              (opt) => opt.label === selectedLabel
                            );
                          handleCurrentNomineeChange(
                            "nominee_relation",
                            selected?.value
                          );
                        }}
                      />
                      {errors.relation && (
                        <div className="error-text">
                          {errors.relation}
                        </div>
                      )}
                    </div>

                    {/* Percentage */}
                    <div className="ucc-form-group">
                      <label>Nominee Percentage (%) *</label>
                      <input
                        type="number"
                        value={currentNomineeForm.nominee_percentage}
                        onChange={(e) =>
                          handleCurrentNomineeChange(
                            "nominee_percentage",
                            e.target.value
                          )
                        }
                        placeholder="Nominee Percentage"
                        className={
                          errors.current_nominee_percentage ? "error" : ""
                        }
                        min="1"
                        max="100"
                      />
                      {errors.current_nominee_percentage && (
                        <div className="error-text">
                          {errors.current_nominee_percentage}
                        </div>
                      )}
                    </div>

                    {/* Identity Type */}
                    <div className="ucc-form-group">
                      <label>Nominee Identity Type *</label>
                      <CustomSelect
                        title="Select Identity Type"
                        options={[
                          "PAN",
                          "AADHAAR",
                          "PASSPORT",
                          "DRIVING LICENSE",
                          "VOTER ID",
                        ]}
                        defaultIndex={
                          currentNomineeForm.nominee_identity_type
                            ? [
                                "PAN",
                                "AADHAAR",
                                "PASSPORT",
                                "DRIVING LICENSE",
                                "VOTER ID",
                              ].findIndex(
                                (type) =>
                                  type ===
                                  currentNomineeForm.nominee_identity_type
                              )
                            : -1
                        }
                        value={currentNomineeForm.nominee_identity_type}
                        onTypeChange={(selectedLabel) => {
                          handleCurrentNomineeChange(
                            "nominee_identity_type",
                            selectedLabel
                          );
                        }}
                        className={
                          errors.current_nominee_identity_type ? "error" : ""
                        }
                      />
                      {errors.current_nominee_identity_type && (
                        <span className="error-text">
                          {errors.current_nominee_identity_type}
                        </span>
                      )}
                    </div>

                    {/* Identity Number */}
                    <div className="ucc-form-group">
                      <label>Nominee Identity Number *</label>
                      <input
                        type="text"
                        value={currentNomineeForm.nominee_identity_number}
                        onChange={(e) =>
                          handleCurrentNomineeChange(
                            "nominee_identity_number",
                            e.target.value
                          )
                        }
                        placeholder="Nominee Identity Number"
                        className={
                          errors.current_nominee_identity_number
                            ? "error"
                            : ""
                        }
                      />
                      {errors.current_nominee_identity_number && (
                        <span className="error-text">
                          {errors.current_nominee_identity_number}
                        </span>
                      )}
                    </div>

                    {/* DOB */}
                    <div className="ucc-form-group">
                      <label>Nominee DOB</label>
                      <input
                        type="date"
                        value={currentNomineeForm.nominee_dob}
                        onChange={(e) =>
                          handleCurrentNomineeChange(
                            "nominee_dob",
                            e.target.value
                          )
                        }
                        max={todayStr}
                      />
                    </div>

                    {/* Guardian if minor */}
                    {currentNomineeForm.is_minor && (
                      <div className="ucc-form-group">
                        <label>Nominee Guardian Name *</label>
                        <input
                          type="text"
                          value={currentNomineeForm.guardian_name}
                          onChange={(e) =>
                            handleCurrentNomineeChange(
                              "guardian_name",
                              e.target.value
                            )
                          }
                          placeholder="Guardian Name (Required for minors)"
                          className={
                            errors.current_guardian_name ? "error" : ""
                          }
                        />
                        {errors.current_guardian_name && (
                          <div className="error-text">
                            {errors.current_guardian_name}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Email */}
                    <div className="ucc-form-group">
                      <label>Nominee Email *</label>
                      <input
                        type="email"
                        value={currentNomineeForm.nominee_email}
                        onChange={(e) =>
                          handleCurrentNomineeChange(
                            "nominee_email",
                            e.target.value
                          )
                        }
                        placeholder="Nominee Email"
                        className={
                          errors.current_nominee_email ? "error" : ""
                        }
                      />
                      {errors.current_nominee_email && (
                        <span className="error-text">
                          {errors.current_nominee_email}
                        </span>
                      )}
                    </div>

                    {/* Mobile */}
                    <div className="ucc-form-group">
                      <label>Nominee Mobile *</label>
                      <input
                        type="text"
                        value={currentNomineeForm.nominee_mobile}
                        onChange={(e) =>
                          handleCurrentNomineeChange(
                            "nominee_mobile",
                            e.target.value
                          )
                        }
                        placeholder="Nominee Mobile"
                        className={
                          errors.current_nominee_mobile ? "error" : ""
                        }
                      />
                      {errors.current_nominee_mobile && (
                        <span className="error-text">
                          {errors.current_nominee_mobile}
                        </span>
                      )}
                    </div>

                    {/* Address */}
                    <div className="ucc-form-group">
                      <label>Nominee Address 1 *</label>
                      <input
                        type="text"
                        value={currentNomineeForm.nominee_address_1}
                        onChange={(e) =>
                          handleCurrentNomineeChange(
                            "nominee_address_1",
                            e.target.value
                          )
                        }
                        placeholder="Nominee Address"
                        className={
                          errors.current_nominee_address_1 ? "error" : ""
                        }
                      />
                      {errors.current_nominee_address_1 && (
                        <span className="error-text">
                          {errors.current_nominee_address_1}
                        </span>
                      )}
                    </div>

                    <div className="ucc-form-group">
                      <label>Nominee Address 2</label>
                      <input
                        type="text"
                        value={currentNomineeForm.nominee_address_2}
                        onChange={(e) =>
                          handleCurrentNomineeChange(
                            "nominee_address_2",
                            e.target.value
                          )
                        }
                        placeholder="Nominee Address 2"
                      />
                    </div>

                    <div className="ucc-form-group">
                      <label>Nominee Address 3</label>
                      <input
                        type="text"
                        value={currentNomineeForm.nominee_address_3}
                        onChange={(e) =>
                          handleCurrentNomineeChange(
                            "nominee_address_3",
                            e.target.value
                          )
                        }
                        placeholder="Nominee Address 3"
                      />
                    </div>

                    {/* Pincode */}
                    <div className="ucc-form-group">
                      <label>Nominee Pincode *</label>
                      <input
                        type="text"
                        value={currentNomineeForm.nominee_pincode}
                        onChange={(e) =>
                          handleCurrentNomineeChange(
                            "nominee_pincode",
                            e.target.value
                          )
                        }
                        placeholder="Nominee Pincode"
                        className={
                          errors.current_nominee_pincode ? "error" : ""
                        }
                      />
                      {errors.current_nominee_pincode && (
                        <span className="error-text">
                          {errors.current_nominee_pincode}
                        </span>
                      )}
                    </div>

                    {/* Country */}
                    <div className="ucc-form-group">
                      <label>Nominee Country *</label>
                      <CustomSelect
                        title="Select Nominee Country"
                        options={countryOptions.map((opt) => opt.label)}
                        defaultIndex={countryOptions.findIndex(
                          (opt) => opt.label === "INDIA"
                        )}
                        value={
                          currentNomineeForm.nominee_country ||
                          countryOptions.find(
                            (opt) => opt.label === "INDIA"
                          )?.value
                        }
                        onTypeChange={(selectedLabel) => {
                          const selected = countryOptions.find(
                            (opt) => opt.label === selectedLabel
                          );
                          handleCurrentNomineeChange(
                            "nominee_country",
                            selected?.value
                          );
                        }}
                        className={
                          errors.current_nominee_country ? "error" : ""
                        }
                      />
                      {errors.current_nominee_country && (
                        <span className="error-message">
                          {errors.current_nominee_country}
                        </span>
                      )}
                    </div>

                    {/* City */}
                    <div className="ucc-form-group">
                      <label>Nominee City</label>
                      <input
                        type="text"
                        value={currentNomineeForm.nominee_city || ""}
                        onChange={(e) =>
                          handleCurrentNomineeChange(
                            "nominee_city",
                            e.target.value
                          )
                        }
                        placeholder="Nominee City"
                      />
                    </div>
                  </div>

                  {/* Percentage Status Message */}
                  {formData.nominees.length > 0 && (
                    <div className="percentage-status">
                      {(() => {
                        const totalPercentage = getTotalPercentage();
                        if (totalPercentage < 100) {
                          return (
                            <div className="remove-nominee-btn">
                              <span>
                                Please add nominees to complete 100%
                                percentage allocation
                              </span>
                            </div>
                          );
                        }
                      })()}
                    </div>
                  )}

                  {/* Form action buttons */}
                  <div className="nominee-form-actions">
                    <CustomIconButton
                      title="Cancel"
                      onClick={cancelNomineeForm}
                      icon={
                        <ArrowRight2
                          size={20}
                          color={COLOR_VARS["SWIFT_COLOR6"]}
                        />
                      }
                    />
                    <CustomIconButton
                      title={
                        editingNomineeIndex !== null
                          ? "Update Nominee"
                          : "Submit Nominee"
                      }
                      onClick={addNominee}
                      icon={
                        <Add
                          size={20}
                          color={COLOR_VARS["SWIFT_COLOR6"]}
                        />
                      }
                    />
                  </div>
                </div>
              )}

              {/* Total Percentage Error */}
              {errors.total_percentage && (
                <div className="error-text total-percentage-error">
                  {errors.total_percentage}
                </div>
              )}
            </div>
          )}

          {/* Next button for nominee section */}
          {formData.nominees.length > 0 &&
            getTotalPercentage() === 100 && (
              <div className="section-actions">
                <CustomIconButton
                  title="Next"
                  onClick={() => proceedToNextStep(4)}
                  icon={
                    <ArrowRight2
                      size={20}
                      color={COLOR_VARS["SWIFT_COLOR6"]}
                    />
                  }
                />
              </div>
            )}
        </>
      )}
    </div>
  );
};

return (
  <div className="ucc-registration-container">
    <div className="ucc-header">
      <div className="ucc-title">
        <h2>Client Registration</h2>
      </div>
    </div>

    <div className="ucc-form-container">
      {/* Draft saved floating indicator */}
      {/* Show Pre-Form or Main Form based on state */}
      {showPreForm && renderPreForm()}

      {showMainForm && (
        <>
          {/* All Form Sections */}
          {renderClientDetails()}
          {renderBankDetails()}
          {renderAddressDetails()}
          {renderNomineesDetails()}
          
          {/* Submit button - only show when all required sections are completed */}
          {(() => {
            // Define required sections based on user type
            const requiredSections = isMinor 
              ? [1, 2, 3] // Client Details, Bank Details, Address Details (nominees skipped for minors)
              : [1, 2, 3, 4]; // Client Details, Bank Details, Address Details, Nominees Details
            
            // Check if all required sections are completed
            const allSectionsCompleted = requiredSections.every(section => 
              completedSteps.includes(section)
            );
            
          return allSectionsCompleted ? (
  <>
    {formData.nominees.length > 0 && getTotalPercentage() === 100 ? (
      <div className="section-actions">
        <div className="ucc-navigation">
          <CustomIconButton
            title={isLoading ? "Submitting..." : "Submit Registration"}
            onClick={handleSubmit}
            disabled={isLoading}
            icon={<ArrowRight2 size={20} color={COLOR_VARS["SWIFT_COLOR6"]} />}
          />
        </div>
      </div>
    ) : null}
  </>
) : null;
          })()}
        </>
      )}
    </div>
  </div>
);
};

export default UCCRegistration;