const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/User");

const router = express.Router();

router.get("/register", (req, res) => {
    res.render("register", { error: null });
});

router.post("/register", async (req, res) => {
    try {
        const username = (req.body.username || "").trim();
        const email = (req.body.email || "").trim().toLowerCase();
        const password = req.body.password || "";

        if (!username || !email || !password) {
            return res.render("register", {
                error: "All fields are required."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.render("register", {
                error: "Invalid email address."
            });
        }

        if (password.length < 8 || Buffer.byteLength(password) > 72) {
            return res.render("register", {
                error: "Password must be at least 8 characters and no more than 72 bytes."
            });
        }

        const existingUser = await User.findOne({
            $or: [{ username }, { email }]
        });

        if (existingUser) {
            return res.render("register", {
                error: "Username or email already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            username,
            email,
            password: hashedPassword
        });

        res.redirect("/login");

    } catch (error) {
        console.error(error.message);

        res.render("register", {
            error: error.code === 11000
                ? "Username or email already exists."
                : "Registration failed."
        });
    }
});

router.get("/login", (req, res) => {
    res.render("login", { error: null });
});

router.post("/login", async (req, res) => {
    try {
        const email = (req.body.email || "").trim().toLowerCase();
        const password = req.body.password || "";

        const user = await User.findOne({ email });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.render("login", {
                error: "Invalid email or password."
            });
        }

        req.session.reset();

        req.session.user = {
            id: user._id.toString(),
            username: user.username,
            email: user.email
        };

        return res.redirect(303, "/dashboard");

    } catch (error) {
        console.error(error.message);

        res.render("login", {
            error: "Login failed."
        });
    }
});

router.get("/logout", (req, res) => {
    req.session.reset();
    res.redirect("/login");
});

module.exports = router;