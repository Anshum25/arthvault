import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import { Component } from "react";
import { sum } from "d3-array";
import { hexToRGBA, isDefined, isNotDefined, first, last } from "react-stockcharts/lib/utils";
class HoverTooltip extends Component {
	constructor(props) { super(props); this.state = {}; }
	drawOnCanvas(ctx, moreProps) { return notRecovered("HoverTooltip.drawOnCanvas"); }
	render() { return <NotRecovered name="HoverTooltip" />; }
	renderSVG(moreProps) { return notRecovered("HoverTooltip.renderSVG"); }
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
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
// TODO(recovery): value lost. Layout constants for the tooltip box (upstream react-stockcharts uses PADDING = 5, X = 10, Y = 10).
// Only reachable from HoverTooltip.drawOnCanvas/renderSVG, which are gap-mode stubs.
const PADDING = 0; // TODO(recovery): value lost
const X = 0; // TODO(recovery): value lost
const Y = 0; // TODO(recovery): value lost
function backgroundShapeSVG({ fill, stroke, opacity, ...props }, { height, width , rx }) {

	return <rect
		height={height}
		width={width}
		fill={fill}
		rx={rx}
		opacity={opacity}
		stroke={stroke} 	
	/>;
}
/* [missing line] */
function tooltipSVG({ fontFamily, fontSize, fontFill , isLabled }, content) {

	const tspans = [];
	let yvalues = '';
	const startY = Y + fontSize * 0.9;

	for (let i = 0; i < content.y.length; i++) {
		const y = content.y[i];
		const textY = startY + (fontSize * (i + 1) + 3);

		if(isLabled)
        {
            tspans.push(<tspan key={`L-${i}`} x={X} y={textY} fill={y.stroke}>{y.label}</tspan>);
            tspans.push(<tspan key={i}>: </tspan>);
            tspans.push(<tspan key={`V-${i}`}>{y.value}</tspan>);
        }
        else
        {
            tspans.push(<tspan key={`V-${i}`} x={X} y={textY} fill={y.stroke}>{y.value}</tspan>);
        }

		yvalues = y.value && y.value !== undefined ? yvalues + ' '+ y.value : yvalues;
	}
	return <text fontFamily={fontFamily} fontSize={fontSize} fill={fontFill} fontWeight={600}>
		<tspan x={X} y={startY}>{content.x} {yvalues.length > 0 && ': ' + yvalues}</tspan>
		{/* {tspans} */}
	</text>;
}
/* [missing line] */
/* [missing line] */
function backgroundShapeCanvas(props, { width, height }, ctx) {
	const { fill, stroke, opacity } = props;

	ctx.fillStyle = hexToRGBA(fill, opacity);
	ctx.strokeStyle = stroke;
	ctx.beginPath();
	ctx.rect(0, 0, width, height);
	ctx.fill();
	ctx.stroke();
}
/* [missing line] */
function tooltipCanvas({ fontFamily, fontSize, fontFill }, content, ctx) {
	const startY = Y + fontSize * 0.9;
	ctx.font = `${fontSize}px ${fontFamily}`;
	ctx.fillStyle = fontFill;
	ctx.textAlign = "left";
	ctx.fillText(content.x, X, startY);

	for (let i = 0; i < content.y.length; i++) {
		const y = content.y[i];
		const textY = startY + (fontSize * (i + 1));
		ctx.fillStyle = y.stroke || fontFill;
		ctx.fillText(y.label, X, textY);

		ctx.fillStyle = fontFill;
		ctx.fillText(": " + y.value, X + ctx.measureText(y.label).width, textY);
	}
}
/* [missing line] */
function drawOnCanvas(ctx, props, context, pointer, height) {

	const { margin, ratio } = context;
	const { bgFill, bgOpacity } = props;
	const { backgroundShapeCanvas, tooltipCanvas } = props;

	const originX = 0.5 * ratio + margin.left;
	const originY = 0.5 * ratio + margin.top;

	ctx.save();

	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.scale(ratio, ratio);

	ctx.translate(originX, originY);

	const { x, y, content, centerX, pointWidth, bgSize } = pointer;

	ctx.fillStyle = hexToRGBA(bgFill, bgOpacity);
	ctx.beginPath();
	ctx.rect(centerX - pointWidth / 2, 0, pointWidth, height);
	ctx.fill();

	ctx.translate(x, y);
	backgroundShapeCanvas(props, bgSize, ctx);
	tooltipCanvas(props, content, ctx);

	ctx.restore();
}
/* [missing line] */
function calculateTooltipSize({ fontFamily, fontSize, fontFill , isInline }, content, ctx) {

	if (isNotDefined(ctx)) {
		const canvas = document.createElement("canvas");
		ctx = canvas.getContext("2d");
	}

	ctx.font = `${fontSize}px ${fontFamily}`;
	ctx.fillStyle = fontFill;
	ctx.textAlign = "left";

	const measureText = (str) => (
		{
			width: ctx.measureText(str).width,
			height: fontSize,
		}
	);

	// console.log(content.y);

	if(isInline)
	{

		const { width, height } = content.y
		.map(({ label, value }) => {
			return value && value !== undefined ? measureText(`${value}`) : {width : 0 , height : 0}
		})
		// Sum all y and x sizes (begin with x label size)
		.reduce((res, size) => sumWidths(res, size), measureText(String(content.x)));

		let addX = width >= 100 ? 3 : 2;

		return {
			width: width + addX * X,
			height: height + 2 * Y
		};
	}
	else
	{
		const { width, height } = content.y
		.map(({ label, value }) => measureText(`${label}: ${value}`))
		// Sum all y and x sizes (begin with x label size)
		.reduce((res, size) => sumSizes(res, size), measureText(String(content.x)));

		return {
			width: width + 2 * X,
			height: height + 2 * Y
		};
	}
	
}
/* [missing line] */
function sumSizes(...sizes) {

	return {
		width: Math.max(...sizes.map(size => size.width)),
		height: sum(sizes, d => d.height),
	};
}
/* [missing line] */
/* [missing line] */
function sumWidths(...sizes)
{


	// console.log(sizes);

	return {
		width : sum(sizes, d => d.width),
		height : Math.max(...sizes.map(size => size.height))
	}
}
/* [missing line] */
function normalizeX(x, bgSize, pointWidth, width) {
	// return x - bgSize.width - pointWidth / 2 - PADDING * 2 < 0
	return x < width / 2
		? x + pointWidth / 2 + PADDING
		: x - bgSize.width - pointWidth / 2 - PADDING;
}
/* [missing line] */
function normalizeY(y, bgSize) {
	return y - bgSize.height <= 0
		? y + PADDING
		: y - bgSize.height - PADDING;
}
/* [missing line] */
function origin(props, moreProps, bgSize, pointWidth) {
	const { chartId, yAccessor } = props;
	const { mouseXY, xAccessor, currentItem, xScale, chartConfig, width } = moreProps;
	let y = last(mouseXY);

	const xValue = xAccessor(currentItem);
	let x = Math.round(xScale(xValue));

	if (isDefined(chartId) && isDefined(yAccessor)
			&& isDefined(chartConfig) && isDefined(chartConfig.findIndex)) {
		const yValue = yAccessor(currentItem);
		const chartIndex = chartConfig.findIndex(x => x.id === chartId);

		y = Math.round(chartConfig[chartIndex].yScale(yValue));
	}

	x = normalizeX(x, bgSize, pointWidth, width);
	y = normalizeY(y, bgSize);

	return [x, y];
}
/* [missing line] */
function helper(props, moreProps, ctx) {
	const { show, xScale, currentItem, plotData } = moreProps;
	const { origin, tooltipContent } = props;
	const { xAccessor, displayXAccessor } = moreProps;

	if (!show || isNotDefined(currentItem)) return;

	const xValue = xAccessor(currentItem);

	if (!show || isNotDefined(xValue)) return;

	const content = tooltipContent({ currentItem, xAccessor: displayXAccessor });
	const centerX = xScale(xValue);
	const pointWidth = Math.abs(xScale(xAccessor(last(plotData))) - xScale(xAccessor(first(plotData)))) / (plotData.length - 1);

	const bgSize = calculateTooltipSize(props, content, ctx);

	const [x, y] = origin(props, moreProps, bgSize, pointWidth);

	return { x, y, content, centerX, pointWidth, bgSize };
}

export default HoverTooltip;
