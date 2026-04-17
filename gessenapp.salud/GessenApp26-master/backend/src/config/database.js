import pkg from "pg";

const { Pool } = pkg;

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "gessenapp",
  password: "2003",
  port: 5433,
});

export default pool;