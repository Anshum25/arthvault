const MFFillingNavData = (data) => {
  if (!data || data.length === 0) return [];

  const mapData = new Map(data.map(item => [item.date, item.nav]));
  const filledData = [];

  let lastKnownNAV = null;
  const start = new Date(data[0].date);
  const end = new Date(data[data.length - 1].date);

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split("T")[0];

    if (mapData.has(dateStr)) {
      lastKnownNAV = mapData.get(dateStr);
    //   console.log(lastKnownNAV)
      filledData.push({ date: dateStr, nav: lastKnownNAV });
    } else if (lastKnownNAV !== null) {
      console.log(`Missing NAV on ${dateStr}, filled with previous NAV: ${lastKnownNAV}`);
      filledData.push({ date: dateStr, nav: lastKnownNAV });
    }
  }

  return filledData;
};

module.exports = { MFFillingNavData };

