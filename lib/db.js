// lib/db.js
import mysql from "mysql2/promise";

const isCloud = process.env.DB_HOST && process.env.DB_HOST !== "localhost";

export async function getPool() {
  const dbConfig = {
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    port: Number(process.env.DB_PORT) || 3306,
    ...(isCloud ? { ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true } } : {}),
  };

  const initConn = await mysql.createConnection(dbConfig);
  await initConn.query(
    `CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || "ryugakusei_job_search"}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
  );
  await initConn.end();

  return mysql.createPool({
    ...dbConfig,
    database: process.env.DB_NAME || "ryugakusei_job_search",
    waitForConnections: true,
    connectionLimit: 10,
  });
}