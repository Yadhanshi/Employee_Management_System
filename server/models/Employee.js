
const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },

    phone: {
        type: String,
        required: true
    },

    department: {
        type: String,
        required: true
    },

    designation: {
        type: String,
        required: true
    },

    joiningDate: {
        type: Date,
        required: true
    }

}, { timestamps: true });

const Employee = mongoose.model("Employee", employeeSchema);

module.exports = Employee;
