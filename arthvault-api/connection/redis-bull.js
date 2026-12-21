const {Queue} = require('bullmq');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({
    path : path.join(__dirname,'../','.env')
});


const {REDIS_HOST,REDIS_PORT,REDIS_PASSWORD} = process.env;

// REDIS CONFIGURATION
const RedisConfig = {
  host: REDIS_HOST,
  port: REDIS_PORT,
  password: REDIS_PASSWORD
}

const OrderQueue = new Queue('order-processing',{
  connection: RedisConfig,
});

exports.OrderQueue = OrderQueue;
