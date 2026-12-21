function GetOTP(length = 6) {
  return Math.floor(100000 + Math.random() * 900000 + 1);
}

function TitleCase(string) {
  if (!string) return "";
  return string.toLowerCase().replace(/\b\w/g, (s) => s.toUpperCase());
}

function findIFSC(clientAccount, accountNo) {
    for (let i = 1; i <= 5; i++) {
      const acc = clientAccount[`account_no_${i}`]?.trim();
      if (acc && acc === accountNo) {
        return clientAccount[`ifsc_code_${i}`] || "";
      }
    }
    return "";
  }
function findBankname(clientAccount, accountNo) {
    for (let i = 1; i <= 5; i++) {
      const acc = clientAccount[`account_no_${i}`]?.trim();
      if (acc && acc === accountNo) {
        return clientAccount[`bank_name_${i}`] || "";
      }
    }
    return "";
  }

function NumberFormat(number, frac = 2) {
  if (!number || isNaN(number)) {
    number = 0;
  };
  return parseFloat(number).toLocaleString("en-IN", {
    minimumFractionDigits: frac,
    maximumFractionDigits: frac,
  });
}

function AdvancedTitleCase(string) {
  if (!string) return "";
  return string
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (s) => s.toUpperCase());
}

function generateToken(data) {
  // data can be any object
  const token = Buffer.from(JSON.stringify(data)).toString("base64");
  return token;
}

function decodeToken(token) {
  try {
    const decoded = Buffer.from(token, "base64").toString("utf-8");
    return JSON.parse(decoded);
  } catch (error) {
    console.error("Invalid token:", error);
    return null;
  }
}

function getISTDateTime() {
  const now = new Date();

  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const obj = {};
  parts.forEach(({ type, value }) => {
    if (type !== "literal") obj[type] = value;
  });

  // Corrected return statement for MySQL DATETIME format: YYYY-MM-DD HH:mm:ss
  return `${obj.year}-${obj.month}-${obj.day} ${obj.hour}:${obj.minute}:${obj.second}`;
}

function calculateEndDate(startDate, installments) {
  if (!startDate || !installments) return null;

  // Parse DD/MM/YYYY
  let [day, month, year] = startDate.split("/").map(Number);

  // Add (installments - 1) months manually
  let totalMonths = (month - 1) + (installments - 1); // zero-based month
  let endYear = year + Math.floor(totalMonths / 12);
  let endMonth = (totalMonths % 12) + 1; // back to 1-based

  // Keep same day (or adjust if month shorter, e.g., 31 Feb → 28 Feb)
  let endDay = Math.min(
    day,
    new Date(endYear, endMonth, 0).getDate() // last day of that month
  );

  // Format DD-MM-YYYY
  const dd = String(endDay-1).padStart(2, "0");
  const mm = String(endMonth).padStart(2, "0");
  const yyyy = endYear;

  return `${yyyy}-${mm}-${dd}`;
}

function formatDateForSQL(dateString, withTime = false) {
  if (!dateString) return null;

  let parts;
  if (dateString.includes("/")) {
    parts = dateString.split("/");
  } else if (dateString.includes("-")) {
    parts = dateString.split("-");
  } else {
    return null;
  }

  const [day, month, year] = parts.map(p => parseInt(p, 10));
  const jsDate = new Date(year, month - 1, day);

  const yyyy = jsDate.getFullYear();
  const mm = String(jsDate.getMonth() + 1).padStart(2, "0");
  const dd = String(jsDate.getDate()).padStart(2, "0");

  if (withTime) {
    const hh = String(jsDate.getHours()).padStart(2, "0");
    const mi = String(jsDate.getMinutes()).padStart(2, "0");
    const ss = String(jsDate.getSeconds()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
  } else {
    return `${yyyy}-${mm}-${dd}`; // No UTC shift
  }
}

function getDayFromDate(dateString) {
  if (!dateString) return null;

  let parts;
  if (dateString.includes("/")) {
    parts = dateString.split("/");
  } else if (dateString.includes("-")) {
    parts = dateString.split("-");
  } else {
    return null;
  }

  // Assume input is DD/MM/YYYY or DD-MM-YYYY
  const day = parseInt(parts[0], 10);
  return day;
}

function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0"); // months are 0-based
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

module.exports = {
  GetOTP,
  TitleCase,
  findIFSC,
  findBankname,
  NumberFormat,
  AdvancedTitleCase,
  generateToken,
  decodeToken,
  getISTDateTime,
  calculateEndDate,
  formatDateForSQL,
  getDayFromDate,
  getTodayDate,
};
