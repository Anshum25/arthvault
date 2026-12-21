import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";

// TODO(recovery): value lost (default benchmark code for the chart). Only used as a default prop of the stubbed component below.
const DEFAULT_BENCHMARK = null;

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   MFChartContainer body (state, refs, effects, range handling and chart JSX lost). Surviving inner function
   from the data-loading effect (uses controller, setRange, setCombinedMapData, setError, setChartLoading
   and mapNAVandBenchmark, all lost):

    // [lines missing]
    async function fetchData() {
                try {
                    const [navRes, benchmarkRes] = await Promise.all([
                        ServerRequest({
                            url: chartType === "watchlist"
                                ? `/mf/navdata/get/${selectedData}`
                                :  isSuperuser
                                    ? `/mf/portdata?account_code=${selectedData}`
                                    : `/mf/portdata?token=${selectedData}`,
                            method: "GET",
                            signal: controller.signal,
                        }),
                        selectedBenchmark
                            ? ServerRequest({
                                url: `/mf/benchmark/get/${selectedBenchmark}`,
                                method: "GET",
                                signal: controller.signal,
                            })
                            : { data: { BenchmarkData: [] } },
                    ]);

                    const navData = navRes.data?.navData || [];
                    const benchmarkData = benchmarkRes.data?.BenchmarkData || [];

                    console.log(navData, benchmarkData)
                    setRange("1Y")
                    // Combine NAV + Benchmark once
                    const combined = mapNAVandBenchmark(navData, benchmarkData);

                    setCombinedMapData(combined);
                } catch (err) {
                    if (err.name !== "AbortError") setError("Failed to load chart data");
                } finally {
                    setChartLoading(false);
                }
            }
    // [lines missing]
*/
function MFChartContainer({
    selectedData,
    selectedBenchmark = DEFAULT_BENCHMARK,
    onChangeLoading,
    chartType,
     isSuperuser,   
}) { return <NotRecovered name="MFChartContainer" />; }

function formatCombinedChartData(data) {
        return data
            .map((item) => {
                const dateObj = new Date(item.date);
                const nav = parseFloat(item.fundNav);
                const benchmark = item.benchmarkNav !== null ? parseFloat(item.benchmarkNav) : null;

                return {
                    date: dateObj,
                    timestamp: dateObj.getTime(),
                    nav: isNaN(nav) ? null : nav,
                    benchmark: isNaN(benchmark) ? null : benchmark,
                    open: isNaN(nav) ? null : nav,
                    high: isNaN(nav) ? null : nav,
                    low: isNaN(nav) ? null : nav,
                    close: isNaN(nav) ? null : nav,
                    volume: 0,
                };
            })
            .filter(d => d.nav !== null);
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
function sliceAndRebase(data, rangeKey) { return notRecovered("sliceAndRebase"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function RangeBox({ range, active, setRange, disabled }) {
    return (
        <div
            className={`mf-range-value ${active ? "active__range" : ""} ${disabled ? "disabled" : ""}`}
            onClick={() => !disabled && setRange(range.value)}
        >
            {range.title}
        </div>
    );
}

export default MFChartContainer;
