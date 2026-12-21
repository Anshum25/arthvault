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
function calculateDateRange(range) {
    const endDate = new Date();
    let startDate = new Date();

    switch (range.toUpperCase()) {
        case "1M":
            startDate.setMonth(endDate.getMonth() - 1);
            break;
        case "3M":
            startDate.setMonth(endDate.getMonth() - 3);
            break;
        case "6M":
            startDate.setMonth(endDate.getMonth() - 6);
            break;
        case "1Y":
            startDate.setFullYear(endDate.getFullYear() - 1);
            break;
        case "5Y":
            startDate.setFullYear(endDate.getFullYear() - 5);
            break;
        case "ALL":
            startDate.setFullYear(2015);
            break;
        default:
            startDate.setFullYear(endDate.getFullYear() - 1);
    }

    const startYear = startDate.getFullYear();
    const endYear = endDate.getFullYear();
    const yearTables = [];

    for (let year = startYear; year <= endYear; year++) {
        yearTables.push(year);
    }

    return {
        startDate: startDate.toISOString().split("T")[0],
        endDate: endDate.toISOString().split("T")[0],
        yearTables,
    };
}
/* [missing line] */
function processChartData(rawData, startDate, endDate) {
    const processedData = [];
    const startDateObj = new Date(startDate);
    const endDateObj = new Date(endDate);

    rawData.forEach((row) => {
        for (const key in row) {
            if (row.hasOwnProperty(key) && key.match(/^\d{2}-\d{2}-\d{4}$/)) {
                const navValue = row[key];

                if (navValue === null || navValue === undefined || navValue === "") {
                    continue;
                }

                const dateParts = key.split("-");
                const day = parseInt(dateParts[0]);
                const month = parseInt(dateParts[1]) - 1;
                const year = parseInt(dateParts[2]);
                const dateObj = new Date(year, month, day);

                if (dateObj >= startDateObj && dateObj <= endDateObj) {
                    processedData.push({
                        date: dateObj.toISOString().split("T")[0],
                        nav: parseFloat(navValue),
                        dateOriginal: key,
                    });
                }
            }
        }
    });

    processedData.sort((a, b) => a.timestamp - b.timestamp);

    const uniqueDataMap = new Map();
    processedData.forEach((item) => {
        uniqueDataMap.set(item.date, item);
    });

    const finalChartData = Array.from(uniqueDataMap.values());

    return finalChartData.sort((a, b) => a.timestamp - b.timestamp);
}
