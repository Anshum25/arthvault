export function generatePurchaseDropdownOptions(minAmt, multiple, maxAmt) {
  const options = [];

  // Ensure at least 500 for minimum start
  options.push("");
  let start = minAmt <= 100 ? 100 : minAmt;

  while (start <= maxAmt) {
    options.push(start);

    // Decide step (multiple) dynamically
    let step;
    if (start < 1000) step = 100
    if (start < 5000) step = 500;
    else if (start < 50000) step = 1000;
    else if (start < 100000) step = 5000;
    else if (start < 500000) step = 10000;
    else step = 100000;

    // If user-provided multiple is larger than step, respect it
    if (multiple > step) step = multiple;

    start += step;
  }

  return options;
}

export function generateRedemptionDropdownOptions(minAmt, multiple, maxAmt) {
  const options = [];

  // Add "All Units" first
  options.push("");
  options.push("ALL");

  // Ensure at least 500 for minimum start
  let start = minAmt <= 1000 ? 1000 : minAmt;

  // Nearest value below maxAmt using your dynamic step logic
  while (start <= maxAmt) {
    options.push(start);

    // Decide step (multiple) dynamically
    let step;
    if (start < 5000) step = 500;
    else if (start < 50000) step = 1000;
    else if (start < 100000) step = 5000;
    else if (start < 500000) step = 10000;
    else step = 100000;

    if (multiple > step) step = multiple;

    // Stop before exceeding the nearest rounded-down value
    if (start + step > maxAmt) break;

    start += step;
  }

  // Add exact maxAmt if not already included
  if (options[options.length - 1] !== maxAmt) {
    options.push(maxAmt);
  }

  return options;
}

export function generateInstallmentsDropdownOptions(minInt, multiple, maxInt) {
  const options = [];

  // Add "All Units" first
  options.push("");
  options.push("Until cancelled");

  // Ensure at least 500 for minimum start
  // let start = minAmt <= 1000 ? 1000 : minAmt;
  let start = minInt ;

  // Nearest value below maxAmt using your dynamic step logic
  while (start <= maxInt) {
    options.push(start);

    // Decide step (multiple) dynamically
    let step;
     step = multiple;

    // Stop before exceeding the nearest rounded-down value
    if (start + step > maxInt) break;

    start += step;
  }

  // Add exact maxAmt if not already included
  if (options[options.length - 1] !== maxInt) {
    options.push(maxInt);
  }

  return options;
}

export const getSipDateOptions = (sipDatesString) => {
  if (!sipDatesString) return ["", "Earliest"];

  const dates = sipDatesString
    .split(",")
    .map(date => Number(date))
    .filter(num => !isNaN(num))
    .sort((a, b) => a - b);

  return ["", "Earliest", ...dates];
};

export function getNextSipInstallmentDate({ isin, day, month, year, desirableDay, sipDates }) {
    // sipDates: array of numbers, e.g., [1, 5, 10, 15, 20, 25]
    // desirableDay: number (1–28) or "Earliest"
 
    const startDate = new Date(year, month - 1, day); // JS month is 0-based
 
    // Generate available SIP dates for the next 1 year
    const availableDates = [];
    let tempDate = new Date(startDate);
    const endDate = new Date(startDate);
    endDate.setFullYear(endDate.getFullYear() + 1);
 
    while (tempDate < endDate) {
        const d = tempDate.getDate();
        if (sipDates.includes(d)) {
            availableDates.push(new Date(tempDate));
        }
        tempDate.setDate(tempDate.getDate() + 1);
    }
 
    // Step 1: Start from +30 days
    let installmentDate = new Date(startDate);
    installmentDate.setDate(installmentDate.getDate() + 31);
 
    if (desirableDay === "Earliest") {
        // Avoid 29/30/31 and push to 1st if needed
        while ([29, 30, 31].includes(installmentDate.getDate())) {
            installmentDate.setDate(installmentDate.getDate() + 1);
        }
    } else {
        desirableDay = parseInt(desirableDay, 10);
        let instDay = installmentDate.getDate();
 
        if (desirableDay > instDay) {
            // Avoid invalid dates
            while ([29, 30, 31].includes(instDay)) {
                installmentDate.setDate(installmentDate.getDate() + 1);
                instDay = installmentDate.getDate();
            }
            installmentDate.setDate(desirableDay);
        } else {
            // Same month or push to next month
            const temp = new Date(installmentDate);
            temp.setDate(desirableDay);
 
            if (installmentDate > temp) {
                temp.setMonth(temp.getMonth() + 1);
                temp.setDate(desirableDay);
            }
            installmentDate = temp;
        }
    }
 
    // Step 2: Align with available SIP dates
    let finalDate = availableDates.find(d => d >= installmentDate);
    if (!finalDate) {
        finalDate = availableDates[availableDates.length - 1]; // fallback
    }
 
    const formatDate = d => d.toLocaleDateString('en-GB'); // dd-mm-yyyy
 
    return {
        ISIN: isin,
        current_date: formatDate(startDate),
        desirable_installment: formatDate(finalDate)
    };
}