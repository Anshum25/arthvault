import BRAND from "../../config/brand";
export function MFBuySellErrorhandling(errorMsg) {
  // Mapping of known errors to user-friendly messages
  const errorMap = {
    "complete the existing netbaning cart, before placing new.": 
      "There is a pending Net Banking payment. That needs to be completed or cancelled before placing a new one",
    
    // 👇 You can keep adding more mappings
    "Amc of given scheme is not mapped with member.":
      `AMC not mapped. Please contact ${BRAND.NAME} customer service for this.`,
      
    "insufficient balance":
      "You don’t have enough balance to complete this transaction."
  };

  // Find a match (case-insensitive)
  const matchedKey = Object.keys(errorMap).find(
    key => errorMsg.toLowerCase().includes(key.toLowerCase())
  );

  // Return friendly message if found, else fallback to original
  return matchedKey ? errorMap[matchedKey] : errorMsg;
}
