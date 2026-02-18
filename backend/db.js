const { Pool } = require("pg");

const pool = new Pool({
  user: "nithinsaravanav",   // your Mac username
  host: "localhost",
  database: "recipes",
  password: "",
  port: 5432,
});

module.exports = pool;
