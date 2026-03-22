require("dotenv").config();
const express = require("express");
const path = require("path");
const connectDB = require("./config/db");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const blogRoutes = require("./routes/blogRoutes");

const app = express();

// Middleware
app.use(cors({ origin: "*" }));
app.use(express.json());

// Connect DB
connectDB();


// API Routes ONLY
app.use("/api/auth", authRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/posts", blogRoutes);

// SERVE FRONTEND FILES DIRECTLY
app.use(express.static(path.join(__dirname, "frontend")));

// SIMPLE ROOT TEST
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "frontend", "index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server: http://localhost:${PORT}`);
  console.log(`📱 Frontend: http://localhost:${PORT}/signup.html`);
});

