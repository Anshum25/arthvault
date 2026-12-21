import { notRecovered } from "../components/NotRecovered/NotRecovered";
import moment from "moment";
import { convertToUNIX } from "./TimeConverter";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding): the market-hours constants `defaultStartTime` / `defaultEndTime` it uses were lost.
function getNextMonths(days, isCount = true) {
  //does not count saturday and sunday
  let nod = 0,
    incr = 1;
  let futureDays = [];

  if (isCount) {
    let today = moment();

    if (isWorkingDay(today)) {
      futureDays.push({
        date: today.clone(),
        startHour: parseInt(today.format("H")),
        startMinute: parseInt(today.format("m")),
        startSecond: parseInt(today.format("s")),
        ...defaultEndTime,
      });
    }
  }

  let addedDay = moment();

  while (nod < days) {
    addedDay = addedDay.add(1, "month").startOf("month").clone();
    nod++;
    // console.log(addedDay,nod);
    futureDays.push({
      date: addedDay.clone(),
      ...defaultStartTime,
      ...defaultEndTime,
    });
  }

  // console.log(futureDays);

  return futureDays;
}
*/
function getNextMonths(days, isCount = true) { return notRecovered("getNextMonths"); }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding): the market-hours constants `defaultStartTime` / `defaultEndTime` it uses were lost.
function getNextDays(days, isCount = true) {
  //does not count saturday and sunday
  let nod = 0,
    incr = 1;
  let futureDays = [];

  if (isCount) {
    let today = moment();

    if (isWorkingDay(today)) {
      futureDays.push({
        date: today.clone(),
        startHour: parseInt(today.format("H")),
        startMinute: parseInt(today.format("m")),
        startSecond: parseInt(today.format("s")),
        ...defaultEndTime,
      });
    }
  }

  let addedDay = moment();

  while (nod < days) {
    addedDay = getNextWorkingDay(addedDay);
    nod++;
    // console.log(addedDay,nod);
    futureDays.push({
      date: addedDay.clone(),
      ...defaultStartTime,
      ...defaultEndTime,
    });
  }

  // console.log(futureDays);

  return futureDays;
}
*/
function getNextDays(days, isCount = true) { return notRecovered("getNextDays"); }
/* [missing line] */
function getNextMinutes(curr, minutes) { return notRecovered("getNextMinutes"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
// NOTE(recovery): isWorkingDay is a gap-mode stub (returns undefined), so this loop would never end;
// its only caller (getNextDays) is stubbed too. Restore isWorkingDay before calling this.
function getNextWorkingDay(day) {
  let isWD = false;
  let nextWorkingDay;
  while (!isWD) {
    let addedDay = day.add(1, "days");
    //if saturday or sunday then skip
    if (isWorkingDay(addedDay)) {
      nextWorkingDay = addedDay.clone();
      isWD = true;
    }
  }

  return nextWorkingDay;
}
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding): the market `holidays` list it uses was lost.
function isWorkingDay(day) {
  if (
    day.format("d") !== "6" &&
    day.format("d") !== "0" &&
    !holidays.includes(day.format("DD-M-YYYY"))
  ) {
    return true;
  } else {
    return false;
  }
}
*/
function isWorkingDay(day) { return notRecovered("isWorkingDay"); }
/* [missing line] */
function generatePointsMinutes(days, incr) {
  let points = [];

  // console.log('generate points');

  days.forEach((day) => {
    let startDT = day.date.clone().set({
      hour: day.startHour,
      minute: day.startMinute,
      second: day.startSecond,
    });

    let endDT = day.date.clone().set({
      hour: day.endHour,
      minute: day.endMinute,
      second: day.endSecond,
    });

    if (startDT < endDT) {
      // console.log(day,startDT,endDT);
      points = points.concat(getMinuteInterval(startDT, endDT, incr));
      // console.log(points[points.length-1])
    }
  });

  // console.log(points.length);
  return points;
}
/* [missing line] */
function generatePointsDays(days) {
  let points = [];

  console.log("generate points");

  days.forEach((day) => {
    points.push({
      date: new Date(
        day.date.clone().set({
          hour: day.startHour,
          minute: day.startMinute,
          second: day.startSecond,
        })
      ),
    });
  });

  console.log(points.length);
  return points;
}
/* [missing line] */
function getMinuteInterval(startDate, endDate, incr) {
  let interval = [];
  while (startDate < endDate) {
    interval.push({
      date: new Date(startDate.add(incr, "minutes").clone()),
    });
  }
  // console.log(interval.length,interval[0],interval[interval.length-1]);
  return interval;
}
/* [missing line] */
function isMarketClosed(curr) {
  if (curr.format("H") >= 15 && curr.format("m") > 29) {
    return true;
  } else {
    return false;
  }
}
/* [missing line] */
function isEnoughTime(day, time) {
  if (isWorkingDay(day) && !isMarketClosed(day)) {
    let EndTime = moment().set({
      year: day.get("year"),
      month: day.get("month"),
      date: day.get("date"),
      hour: 15,
      minute: 29,
      second: 0,
    });

    let duration = moment.duration(EndTime.diff(day));

    return duration.asMinutes() >= time
      ? {
          enough: true,
          duration: parseInt(duration.asMinutes()),
        }
      : {
          enough: false,
          duration: parseInt(duration.asMinutes()),
        };
  } else {
    return false;
  }
}
/* [missing line] */
function getFuturePoints(lastPoint, range) { return notRecovered("getFuturePoints"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function getStartPointIndex(data, range, lastPoint, firstPoint) { return notRecovered("getStartPointIndex"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding): the market-hours constants `defaultStartTime` / `defaultEndTime` it uses were lost.
function getEndOfDayMinutes(lastPoint) {
  let last = moment(lastPoint.date);
  let curr = moment();

  if (isMarketClosed(curr)) {
    return [];
  } else {
    // console.log(last);
    let startDT = last.clone().set({
      hour: last.get("hour"),
      minute: last.get("minutes"),
      second: last.get("seconds"),
    });

    let endDT = last.clone().set({
      hour: defaultEndTime.endHour,
      minute: defaultEndTime.endMinute,
      second: defaultEndTime.endSecond,
    });

    // console.log(startDT,endDT);
    let points = getMinuteInterval(startDT, endDT, 1);
    // console.log(points);
    return points;
  }
}
*/
function getEndOfDayMinutes(lastPoint) { return notRecovered("getEndOfDayMinutes"); }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding): the market-hours constants `defaultStartTime` / `defaultEndTime` it uses were lost.
function generateMarketDay(date) {
  let startDT = moment(date).clone().set({
    hour: defaultStartTime.startHour,
    minute: defaultStartTime.startMinute,
    second: defaultStartTime.startSecond,
  });

  let endDT = moment(date).clone().set({
    hour: defaultEndTime.endHour,
    minute: defaultEndTime.endMinute,
    second: defaultEndTime.endSecond,
  });

  // console.log(startDT,endDT);
  let points = getMinuteInterval(startDT, endDT, 5);
  // console.log(points);
  return points;
}
*/
function generateMarketDay(date) { return notRecovered("generateMarketDay"); }
/* [missing line] */
function filterBigData(data, range) {
  let filteredData = [];
  let startUNIX = convertToUNIX(range);
  console.log(data.length, startUNIX, typeof data);
  if (range === "1Y") {
    filteredData = data.filter((d) => {
      return moment(d.date).clone().unix() > startUNIX;
    });
  } else if (range === "5Y") {
    filteredData = data.filter((d, i) => {
      return moment(d.date).clone().unix() > startUNIX && i % 5 === 0;
    });
  } else {
    let start = data ? data[0] : null;
    if (start) {
      let m = moment(start.date).get("month");
      filteredData.push(start);

      data.forEach((d) => {
        if (moment(d.date).get("month") !== m) {
          filteredData.push(d);
          m = moment(d.date).get("month");
        }
      });
    }
  }

  console.log(filteredData.length);
  return filteredData;
}
