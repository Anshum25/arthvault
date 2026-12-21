const mysql = require("mysql");
const dotenv = require('dotenv');
const path = require('path');


dotenv.config({
    path : path.join(__dirname,'../.env')
});


// A pool reconnects on its own; a single connection would crash the server when MySQL drops it.
var conn = mysql.createPool({
    connectionLimit : 5,
    host : process.env.DB_HOST,
    port : process.env.DB_PORT || 3306,
    user : process.env.DB_USER,
    password : process.env.DB_PASSWORD,
    database : process.env.DB_NAME,
    multipleStatements : false
});

exports.conn = conn;
