const express = require("express");
const Task = require("../models/Task");
const ensureLogin = require("../middleware/auth");

const router = express.Router();

router.use(ensureLogin);

router.get("/dashboard", async (req, res) => {
    try {
        const userId = req.session.user.id;

        const total = await Task.count({ where: { userId } });

        const pending = await Task.count({
            where: { userId, status: "pending" }
        });

        const completed = await Task.count({
            where: { userId, status: "completed" }
        });

        res.render("dashboard", {
            total,
            pending,
            completed
        });
    } catch (error) {
        res.status(500).send("Unable to load dashboard.");
    }
});

router.get("/tasks", async (req, res) => {
    try {
        const tasks = await Task.findAll({
            where: { userId: req.session.user.id },
            order: [["createdAt", "DESC"]]
        });

        res.render("tasks", { tasks });
    } catch (error) {
        res.status(500).send("Unable to load tasks.");
    }
});

router.get("/tasks/add", (req, res) => {
    res.render("addTask", { error: null });
});

router.post("/tasks/add", async (req, res) => {
    try {
        const title = (req.body.title || "").trim();
        const description = req.body.description || "";
        const dueDate = req.body.dueDate || null;
        const status = req.body.status;

        if (!title || title.length > 255) {
            return res.render("addTask", {
                error: "Enter a valid task title."
            });
        }

        if (!["pending", "completed"].includes(status)) {
            return res.render("addTask", {
                error: "Invalid task status."
            });
        }

        await Task.create({
            title,
            description,
            dueDate,
            status,
            userId: req.session.user.id
        });

        res.redirect("/tasks");
    } catch (error) {
        res.render("addTask", {
            error: "Unable to create task."
        });
    }
});

router.get("/tasks/edit/:id", async (req, res) => {
    try {
        const task = await Task.findOne({
            where: {
                id: req.params.id,
                userId: req.session.user.id
            }
        });

        if (!task) {
            return res.status(404).send("Task not found.");
        }

        res.render("editTask", {
            task,
            error: null
        });
    } catch (error) {
        res.status(500).send("Unable to load task.");
    }
});

router.post("/tasks/edit/:id", async (req, res) => {
    try {
        const task = await Task.findOne({
            where: {
                id: req.params.id,
                userId: req.session.user.id
            }
        });

        if (!task) {
            return res.status(404).send("Task not found.");
        }

        const title = (req.body.title || "").trim();
        const description = req.body.description || "";
        const dueDate = req.body.dueDate || null;
        const status = req.body.status;

        if (!title || title.length > 255) {
            return res.render("editTask", {
                task,
                error: "Enter a valid task title."
            });
        }

        if (!["pending", "completed"].includes(status)) {
            return res.render("editTask", {
                task,
                error: "Invalid task status."
            });
        }

        await task.update({
            title,
            description,
            dueDate,
            status
        });

        res.redirect("/tasks");
    } catch (error) {
        res.status(500).send("Unable to update task.");
    }
});

router.post("/tasks/delete/:id", async (req, res) => {
    try {
        await Task.destroy({
            where: {
                id: req.params.id,
                userId: req.session.user.id
            }
        });

        res.redirect("/tasks");
    } catch (error) {
        res.status(500).send("Unable to delete task.");
    }
});

router.post("/tasks/status/:id", async (req, res) => {
    try {
        const task = await Task.findOne({
            where: {
                id: req.params.id,
                userId: req.session.user.id
            }
        });

        if (!task) {
            return res.status(404).send("Task not found.");
        }

        await task.update({
            status: task.status === "pending"
                ? "completed"
                : "pending"
        });

        res.redirect("/tasks");
    } catch (error) {
        res.status(500).send("Unable to update status.");
    }
});

module.exports = router;