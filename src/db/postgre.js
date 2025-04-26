const { Sequelize } = require("sequelize");

const db = new Sequelize({
  dialect: process.env.DIALECT || "postgres",
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  username: process.env.DB_USER || "user",
  password: process.env.DB_PASS || "user",
  database: process.env.DB_NAME || "meetings",
  logging: false,
  define: {
    timestamps: false,
  },
});
const connectDB = async () => {
  try {
    await db.authenticate();
    console.log("Database connection has been established successfully.");
  } catch (error) {
    console.error("Unable to connect to the database:", error);
  }
};
module.exports = { db, connectDB };
