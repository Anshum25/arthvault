const express = require('express');
const cors = require('cors');
const path = require('path');
const authenticate = require('./authenticate');
const cookieParser = require('cookie-parser');
const PORT = process.env.PORT || 8080;

const app = express();

app.use(cors({
    origin : true,
    credentials : true
}));


const fs = require('fs');
const LANDING_PAGE = path.join(__dirname, '../../index.html');
app.get('/', function (req, res) {
    // A separate landing page can sit next to the app folder; otherwise serve the app.
    const page = fs.existsSync(LANDING_PAGE) ? LANDING_PAGE : path.join(__dirname, '../build', 'index.html');
    res.sendFile(page);
});

app.use('/static-content', express.static(path.join(__dirname,'../../static-content')));
app.use(express.static(path.join(__dirname,'../build')));
app.use(cookieParser());

app.get('/auth', async (req, res) => {

    const token = req.query.token;
    const advisor = req.query.advisor ? req.query.advisor : "false";

    const data = await authenticate(token, advisor);
    if (!data.error) {
        res.cookie('token', data.token);
        res.cookie('advisor', data.advisor);
        // The token link carries no role; drop a stale one from an earlier session.
        res.clearCookie('role');
        res.redirect('/login');
    }
    else {
        res.status(401).json(data);
    }
});

app.get('/auth/smallcase', async (req, res) => {

    const token = req.query.token;
    const data = await authenticate(token);
    if (!data.error) {
        res.clearCookie('role');
        res.cookie('token', data.token).redirect('/smallcase');
    }
    else {
        res.status(401).json(data);
    }
});

app.get('/login',function(req,res){
    res.sendFile(path.join(__dirname, '../build', 'index.html'));
});

app.get('/*', function (req, res) {
    res.sendFile(path.join(__dirname, '../build', 'index.html'));
});

app.listen(PORT,()=>{
    console.log(`server started on http://localhost:${PORT}`);
});