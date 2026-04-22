const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Student = require("../models/Student");
const auth = require("../middleware/auth");

const router = express.Router();


// 🔹 REGISTER
router.post("/register", async (req, res) => {
    const { name, email, password, course } = req.body;

    try {
        const existingUser = await Student.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ msg: "Email already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newStudent = new Student({
            name,
            email,
            password: hashedPassword,
            course
        });

        await newStudent.save();

        res.json({ msg: "Registered successfully" });

    } catch (err) {
        res.status(500).json({ msg: "Server error" });
    }
});


// 🔹 LOGIN
router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await Student.findOne({ email });

        if (!user) {
            return res.status(400).json({ msg: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({ msg: "Invalid credentials" });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({ token });

    } catch (err) {
        res.status(500).json({ msg: "Server error" });
    }
});


// 🔹 UPDATE PASSWORD
router.put("/update-password", auth, async (req, res) => {
    const { oldPassword, newPassword } = req.body;

    try {
        const user = await Student.findById(req.user.id);

        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ msg: "Old password is incorrect" });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        res.json({ msg: "Password updated successfully" });

    } catch (err) {
        res.status(500).json({ msg: "Server error" });
    }
});


// 🔹 UPDATE COURSE
router.put("/update-course", auth, async (req, res) => {
    const { course } = req.body;

    try {
        const user = await Student.findById(req.user.id);

        user.course = course;
        await user.save();

        res.json({ msg: "Course updated successfully" });

    } catch (err) {
        res.status(500).json({ msg: "Server error" });
    }
});


// 🔹 GET USER (Dashboard)
router.get("/me", auth, async (req, res) => {
    try {
        const user = await Student.findById(req.user.id).select("-password");
        res.json(user);
    } catch {
        res.status(500).json({ msg: "Server error" });
    }
});

module.exports = router;