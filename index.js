const express = require("express");
const cloudinary = require("cloudinary").v2;
const { default: mongoose } = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Mongo DB Connections
mongoose.connect(process.env.MONGODB_URI);

const PORT = process.env.PORT || 3000;

// Middleware Connections
app.use(express.json());
app.use(cors());

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_APIKEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Routes

// ------ BASE ROUTE ------ //
app.get("/", async (req, res) => {
  try {
    res.status(200).json({ message: "Bienvenue dans le service de Vinted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ------ LOGIN / SIGNUP ------ //
const loginRoutes = require("./routes/login");
app.use(loginRoutes);

//
const offerRoutes = require("./routes/offer");
app.use(offerRoutes);

// ------ ERROR 404 ------ //
app.all(/.*/, (req, res) => {
  res.status(400).json({ message: "Page not found" });
});

// Connection
app.listen(PORT, () => {
  console.log("🚀 App running in port: " + PORT);
});
