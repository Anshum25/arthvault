import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function StockChartNew({
  chartDimension,
  chartProps,
  closePrice,
  currentPrice,
}) { return <NotRecovered name="StockChartNew" />; }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Originally an inner function of StockChartNew; it depends on component scope
   (chartProps, setChartConfig, chartConfig, currentPrice) and helpers whose code was lost.
function SetupChart() {
    // console.log("======== CHART SETUP ========", currentPrice);
    const {
      chart_data: input_data = [],
      extra_data = [],
      last_point,
      start_index,
    } = chartProps;

    const split_data = splitAdjustment(input_data);
    const chart_data = split_data.concat(extra_data);
    const LENGTH_TO_SHOW = chart_data.length - start_index;

    // console.log(chart_data)
    // console.log(LENGTH_TO_SHOW)

    const calculated_data = chart_data.slice(-LENGTH_TO_SHOW);
    const accessor_data = calculated_data;

    // console.log(calculated_data)

    const indexCalculator =
      discontinuousTimeScaleProviderBuilder().indexCalculator();
    const { index } = indexCalculator(calculated_data);

    const xScaleProvider =
      discontinuousTimeScaleProviderBuilder().withIndex(index);
    const {
      data: linear_data,
      xScale,
      xAccessor,
      displayXAccessor,
    } = xScaleProvider(accessor_data);

    // console.log(input_data,extra_data,last_point,linear_data)

    const x_start = xAccessor(last(linear_data));
    const x_end = xAccessor(
      linear_data[Math.max(0, linear_data.length - LENGTH_TO_SHOW)]
    );

    const xExtents = [x_start, x_end];
    // console.log("SETUP => ", xExtents);

    setChartConfig({
      api_data: input_data,
      extra_data: extra_data,
      data: linear_data,
      last_point,
      xScale,
      xExtents,
      xAccessor,
      displayXAccessor,
    });
  }
*/
function SetupChart() { return notRecovered("SetupChart"); }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Originally an inner function of StockChartNew; it depends on component scope
   (chartProps, setChartConfig, chartConfig, currentPrice) and helpers whose code was lost.
function UpdateChart() {
    const { data: chart_data } = chartConfig;

    // console.log(chart_data);
    if (!chart_data) return;

    let index = false;

    for (let i = chart_data.length - 1; i >= 0; i--) {
      if (chart_data[i].close) {
        index = i;
        break;
      }
    }

    chart_data[index]["close"] = currentPrice;

    // setChartConfig({
    //   data: linear_data,
    // });
  }
*/
function UpdateChart() { return notRecovered("UpdateChart"); }
/* [missing line] */
function HandleLoadMore(start, end) { return notRecovered("HandleLoadMore"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function GetYExtents(range, high, low) {
    if (range === "1Y") {
      return [high + high * (10 / 100), low - low * (10 / 100)];
    }
    return [high + high * (1 / 100), low - low * (1 / 100)];
  }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function ChartComponents({ DEVICE_SIZE, range, closePrice, xGrid, yGrid }) { return notRecovered("ChartComponents"); }
