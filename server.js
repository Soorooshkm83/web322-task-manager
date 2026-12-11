/********************************************************************************
* WEB322 - Assignment 03
*
* I declare that this assignment is my own work in accordance with Seneca's
* Academic Integrity Policy:
*
* https://www.senecapolytechnic.ca/about/policies/academic-integrity-policy.html
*
* Name: soroosh jazemi matin Student ID: ______________ Date: 12/10
*
********************************************************************************/
require("dotenv").config();

const express = require("express");
const path = require("path");
const clientSessions = require("client-sessions");

const connectMongoDB = require("./config/mongodb");
const sequelize = require("./config/postgres");

const authRoutes = require("./routes/auth");
const taskRoutes = require("./routes/tasks");

const User = require("./models/User");
require("./models/Task");

const app = express();
app.set("trust proxy", 1);

app.use((req, res, next) => {
    req.connection.proxySecure = req.secure;
    next();
});
app.get("/health", (req, res) => {
    res.status(200).send("Server is working");
});
const PORT = process.env.PORT || 8080;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(clientSessions({
    cookieName: "session",
    secret: process.env.SESSION_SECRET,
    duration: 30 * 60 * 1000,
    activeDuration: 0,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production"
    }
}));

app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

app.get("/", (req, res) => {
    res.redirect(req.session.user ? "/dashboard" : "/login");
});

app.use("/", authRoutes);
app.use("/", taskRoutes);

app.use((req, res) => {
    res.status(404).send("Page not found.");
});

let initialization;

function initialize() {
    if (!initialization) {
        initialization = (async () => {
            await connectMongoDB();
            await User.init();
            await sequelize.authenticate();
            await sequelize.sync();
            console.log("Databases connected");
        })().catch(error => {
            initialization = null;
            throw error;
        });
    }

    return initialization;
}

if (require.main === module) {
    initialize()
        .then(() => {
            app.listen(PORT, () => {
                console.log(`Server running on port ${PORT}`);
            });
        })
        .catch(error => {
            console.error(error);
            process.exit(1);
        });
}
module.exports = async (req, res) => {
    if (req.url === "/health") {
        return app(req, res);
    }

    try {
        await initialize();
        app(req, res);
    } catch (error) {
        console.error("Initialization failed:", error);
        res.statusCode = 500;
        res.end("Database connection failed.");
    }
};
