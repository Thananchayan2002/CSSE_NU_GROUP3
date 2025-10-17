const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db.js");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const userRoute = require("./routes/User.js");
const patientRoute = require("./routes/Patient.js");

dotenv.config();
const app = express();

app.use(express.json());    
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*", // tighten for production
    credentials: false,
  })
);
app.use(morgan("dev"));

connectDB();

// Test endpoint
app.get('/test', (req, res) => {
  res.json({ message: 'Server is running!' });
});

app.use("/api/user", userRoute);
app.use("/api/patients", patientRoute);

const PORT = process.env.PORT || 5002;
app.listen(PORT, '0.0.0.0', () => {
  console.log("Server running on http://0.0.0.0:5001");
});

