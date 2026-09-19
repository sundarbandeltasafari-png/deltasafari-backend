const dotenv = require('dotenv');
dotenv.config();
var mysql = require('mysql');

var connection = mysql.createPool({
    connectionLimit: 10,
    host: process.env.DBHOST || 'localhost',
    user: process.env.DBUSER || 'root',
    password: process.env.DBPASS || '',
    database: process.env.DB || 'deltasafari',
    charset: 'utf8mb4'
});

connection.on('connection', function (conn) {
    conn.on('error', function (err) {
        if (err.code === 'PROTOCOL_CONNECTION_LOST' || err.code === 'ECONNRESET') {
            conn.destroy();
        }
    });
});

module.exports = connection;