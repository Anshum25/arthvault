"use strict";

// NSE cash-market timetable in IST. Holidays come from NSE_HOLIDAYS; without that list the
// status says so instead of pretending to know.
const IST_OFFSET_MIN = 330;

function istParts(date) {
  const t = new Date(date.getTime() + IST_OFFSET_MIN * 60000);
  return {
    day: t.getUTCDay(),
    minutes: t.getUTCHours() * 60 + t.getUTCMinutes(),
    ymd: t.toISOString().slice(0, 10),
  };
}

function nseMarketStatus(now = new Date(), holidays = []) {
  const { day, minutes, ymd } = istParts(now);
  const calendarLoaded = holidays.length > 0;
  const base = { exchange: "NSE", segment: "CM", calendarLoaded, asOf: now.toISOString() };
  if (day === 0 || day === 6) return { ...base, phase: "CLOSED", reason: "Weekend" };
  if (holidays.includes(ymd)) return { ...base, phase: "CLOSED", reason: "Exchange holiday" };
  if (minutes >= 9 * 60 && minutes < 9 * 60 + 15) return { ...base, phase: "PRE_OPEN", reason: "Pre-open session" };
  if (minutes >= 9 * 60 + 15 && minutes < 15 * 60 + 30) return { ...base, phase: "OPEN", reason: "Normal market" };
  return { ...base, phase: "CLOSED", reason: minutes < 9 * 60 ? "Before market hours" : "After market hours" };
}

module.exports = { nseMarketStatus, istParts };
