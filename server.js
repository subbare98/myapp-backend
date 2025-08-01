const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const mysql = require("mysql2");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Database connection
const db = mysql.createConnection({
  host: "localhost",    // change if your DB is remote
  user: "root",         // your MySQL username
  password: "Playday@29_22",         // your MySQL password
  database: "work_management",
});

db.connect((err) => {
  if (err) {
    console.error("Database connection failed:", err);
    process.exit(1);
  }
  console.log("Connected to MySQL database");
});

// Test route
app.get("/", (req, res) => {
  res.send("Backend is running!");
});

// API route to save employee work data
app.post("/api/workupdate", (req, res) => {
  const { name, empId, date, assignedWork, completedWork, pendingWork } = req.body;
  const sql =
    "INSERT INTO employee_work (name, empId, date, assignedWork, completedWork, pendingWork) VALUES (?,?,?,?,?,?)";
  db.query(sql, [name, empId, date, assignedWork, completedWork, pendingWork], (err, result) => {
    if (err) {
      console.error("DB Insert Error: ", err);
      return res.status(500).json({ message: "Database error" });
    }
    res.json({ message: "Data saved successfully", id: result.insertId });
  });
});
// API route to create a new user
app.post("/api/create-user", (req, res) => {
  const { name, email, password, role } = req.body;

  const sql = "INSERT INTO users (name, email, password, role) VALUES (?,?,?,?)";
  db.query(sql, [name, email, password, role], (err, result) => {
    if (err) {
      console.error("Error creating user:", err);
      return res.status(500).json({ message: "Database error" });
    }
    res.json({ message: "User created successfully", userId: result.insertId });
  });
});
// API route to handle login
app.post("/api/login", (req, res) => {
  const { email, password, role } = req.body;

  const sql = "SELECT * FROM users WHERE email=? AND password=? AND role=?";
  db.query(sql, [email, password, role], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length === 0) return res.status(401).json({ message: "Invalid credentials" });

    res.json({ message: "Login successful", user: results[0] });
  });
});
// API route to reset password

app.put("/api/reset-password", (req, res) => {
  const { email, newPassword } = req.body;

  const sql = "UPDATE users SET password=? WHERE email=?";
  db.query(sql, [newPassword, email], (err, result) => {
    if (err) {
      console.error("Error updating password:", err);
      return res.status(500).json({ message: "Database error" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ message: "Password updated successfully" });
  });
});





// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});