const express = require("express");
require("dotenv").config();
const bodyParser = require("body-parser");
const indexRoutes = require("./routes/index");
const { connectDB } = require("./db/postgre");
const { configDotenv } = require("dotenv");

const app = express();

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use("/api", indexRoutes);

const startServer = async () => {
  await connectDB();
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

module.exports = { startServer };
