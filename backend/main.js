require('dotenv').config();

require('./database');

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const app = express();

const allowedOrigins = [
    'http://localhost:3000',
    'https://e-governance-municipal-system.onrender.com'
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));

app.use(cookieParser());

app.use(express.json({
    limit: '200mb'
}));

app.use(express.urlencoded({
    limit: '200mb',
    extended: true,
    parameterLimit: 1000000
}));

app.use('/complaint', require('./routes/complaintsRoute'));
app.use('/user', require('./routes/userRoute'));
app.use('/employee', require('./routes/employeeRoute'));
app.use('/admin', require('./routes/adminRoute'));

setTimeout(() => {
    console.log("Starting cron jobs...");

    try {
        require('./cronjobs');
    } catch (err) {
        console.error("Cron job error:", err.message);
    }
}, 2000);

const PORT = process.env.PORT || 3307;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});