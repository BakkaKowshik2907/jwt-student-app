const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
require("dotenv").config();
 
const app = express();
 
app.use(cors({
  origin: [
    "https://jwt-student-app-frontend-ten.vercel.app"
  ]
}));

app.use(express.json());
 
// Demo user store. In a real application, use a database.
let users = [];
let students = [
    { id: 1, name: "Ravi", course: "Java Full Stack" },
    { id: 2, name: "Kiran", course: "ReactJS" },
    { id: 3, name: "Suresh", course: "Angular" }
];
 
async function initializeUser() {
    const hashedPassword = await bcrypt.hash("admin123", 10);
    users.push({
        id: 1,
        username: "admin",
        password: hashedPassword
    });
}
 

app.post("/api/students", verifyToken, (req, res) => {
    const { name, course } = req.body;

    if (
        typeof name !== "string" ||
        typeof course !== "string" ||
        !name.trim() ||
        !course.trim()
    ) {
        return res.status(400).json({
            message: "Name and course are required"
        });
    }

    // Normalize values to prevent case and space differences
    const cleanName = name.trim().toLowerCase();
    const cleanCourse = course.trim().toLowerCase();

    // Check for an existing student with the same name and course
    const duplicate = students.some(student =>
        student.name.trim().toLowerCase() === cleanName &&
        student.course.trim().toLowerCase() === cleanCourse
    );

    if (duplicate) {
        return res.status(409).json({
            message: "Duplicate student record! This student already exists."
        });
    }

    const newStudent = {
        id: Date.now(),
        name: name.trim(),
        course: course.trim()
    };

    students.push(newStudent);

    return res.status(201).json({
        message: "Student added successfully",
        student: newStudent
    });
});

 
// GET /api/students - protected endpoint
app.get("/api/students", verifyToken, (req, res) => {
    res.json({
        message: "Students retrieved successfully",
        user: req.user.username,
        students: students
    });
});
 
// POST /api/students - protected endpoint
app.post("/api/students", verifyToken, (req, res) => {
    const { name, course } = req.body;
 
    if (!name || !course) {
        return res.status(400).json({
            message: "Name and course are required"
        });
    }
 
    const newStudent = {
        id: Date.now(),
        name,
        course
    };
 
    students.push(newStudent);
 
    res.status(201).json({
        message: "Student added successfully",
        student: newStudent
    });
});
 
// DELETE /api/students/:id - protected endpoint
app.delete("/api/students/:id", verifyToken, (req, res) => {
    const id = Number(req.params.id);
    const initialLength = students.length;
 
    students = students.filter(s => s.id !== id);
 
    if (students.length === initialLength) {
        return res.status(404).json({
            message: "Student not found"
        });
    }
 
    res.json({
        message: "Student deleted successfully"
    });
});
 
const PORT = process.env.PORT || 5000;
 
initializeUser().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});
