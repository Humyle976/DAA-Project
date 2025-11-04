require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const mapRoutes = require("./routers/mapRoutes");
const { randomizeWeights } = require("./utils/cron");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api", mapRoutes);

const PORT = process.env.PORT || 5000;
const MONGO_URI = `mongodb://${process.env.MONGO_USER}:${process.env.MONGO_PASS}@${process.env.MONGO_HOST}:${process.env.MONGO_PORT}/${process.env.MONGO_DB}?authSource=admin`;


mongoose
  .connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongotDB");
    app.listen(PORT, () => console.log("Server running on port", PORT));
    const intervalMs = parseInt(
      process.env.RANDOMIZE_INTERVAL_MS || "30000",
      10
    );
    //randomizeWeights(intervalMs);
  })
  .catch((err) => console.error("❌ MongoDB connection error:", err));

