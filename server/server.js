
const dns = require("node:dns");

// DNS configuration
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const employeeRoutes = require("./routes/employeeRoutes");

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

// Test API
app.get("/", (req, res) => {
    res.send("Employee Management Backend is Running!");
});

// Employee APIs
app.use("/api/employees", employeeRoutes);

// Server configuration
const PORT = process.env.PORT || 5000;

// Connect database and start server
connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("Server startup failed:", error.message);
        process.exit(1);
    });
