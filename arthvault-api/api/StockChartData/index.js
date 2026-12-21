const GetStockData = require("./GetStockData");

const StockChartData = require("express").Router();

StockChartData.get("/stockdata", async (req, res) => {
  // console.log(req.originalUrl);
  let options = req.query;
  // console.log(options);

  const data = await GetStockData(options);
  res.json(data);
});

exports.StockChartData = StockChartData;

