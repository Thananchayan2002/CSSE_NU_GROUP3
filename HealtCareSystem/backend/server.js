const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db.js");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const userRoute = require("./routes/User.js"); 
const settingsRoute = require("./routes/Settings.js");
const doctorRoute = require("./routes/Doctor.js"); 
const staffRoute = require("./routes/Staff.js");
const departmentRoute = require("./routes/Department.js");
const patientRoute = require("./routes/Patient.js");
const appointmentRoute = require("./routes/Appointment.js");
const medicalRecordRoute = require("./routes/MedicalRecord.js");
const doctorScheduleRoute = require("./routes/DoctorSchedule.js");
 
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

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

connectDB();

app.use("/api/user", userRoute);
app.use("/api/settings", settingsRoute);
app.use("/api/doctors", doctorRoute);
app.use("/api/staff", staffRoute);
app.use("/api/departments", departmentRoute);
app.use("/api/patients", patientRoute);
app.use("/api/appointments", appointmentRoute);
app.use("/api/medical-records", medicalRecordRoute);
app.use("/api/doctor-schedule", doctorScheduleRoute);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
