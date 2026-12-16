
const express = require("express");

const router = express.Router();

const {
    getEmployees,
    getEmployee,
    createEmployee,
    updateEmployee,
    deleteEmployee
} = require("../controllers/employeeController");

// Get all employees
router.get("/", getEmployees);

// Get employee by ID
router.get("/:id", getEmployee);

// Add employee
router.post("/", createEmployee);

// Update employee
router.put("/:id", updateEmployee);

// Delete employee
router.delete("/:id", deleteEmployee);

module.exports = router;
