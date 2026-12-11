const { DataTypes } = require("sequelize");
const sequelize = require("../config/postgres");

const Task = sequelize.define("Task", {
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    dueDate: {
        type: DataTypes.DATE,
        allowNull: true
    },
    status: {
        type: DataTypes.STRING,
        defaultValue: "pending",
        validate: {
            isIn: [["pending", "completed"]]
        }
    },
    userId: {
        type: DataTypes.STRING,
        allowNull: false
    }
});

module.exports = Task;