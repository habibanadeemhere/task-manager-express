const express = require("express");
const fs = require("fs");

const app = express();
app.use(express.json());

const dataFile = "tasks.json";

// --------------------read file--------------------
const getAllTasks = (cb) => {
  fs.readFile(dataFile, "utf8", (err, data) => {
    if (err) return cb(err, null);

    try {
      const tasksList = JSON.parse(data || "[]");
      cb(null, tasksList);
    } catch (err) {
      cb(err, null);
    }
  });
};

// --------------------write file--------------------
const saveAllTasks = (tasksList, cb) => {
  fs.writeFile(dataFile, JSON.stringify(tasksList, null, 2), (err) => {
    if (err) return cb(err);
    cb(null);
  });
};

// --------------------create task--------------------
app.post("/tasks", (req, res) => {
  const taskData = req.body;

  getAllTasks((err, tasksList) => {
    if (err) return res.status(500).send("Error reading data");

    taskData.id = Date.now();
    tasksList.push(taskData);

    saveAllTasks(tasksList, (err) => {
      if (err) return res.status(500).send("Error saving task");
      res.send("Task added successfully");
    });
  });
});

// --------------------get all tasks--------------------
app.get("/tasks", (req, res) => {
  getAllTasks((err, tasksList) => {
    if (err) return res.status(500).send("Error fetching tasks");
    res.json(tasksList);
  });
});

// --------------------update task--------------------
app.put("/tasks/:id", (req, res) => {
  const taskId = parseInt(req.params.id);

  getAllTasks((err, tasksList) => {
    if (err) return res.status(500).send("Error reading tasks");

    const taskIndex = tasksList.findIndex((t) => t.id === taskId);

    if (taskIndex === -1) {
      return res.status(404).send("Task not found");
    }

    tasksList[taskIndex] = {
      ...tasksList[taskIndex],
      ...req.body,
    };

    saveAllTasks(tasksList, (err) => {
      if (err) return res.status(500).send("Error updating task");
      res.send("Task updated successfully");
    });
  });
});

// --------------------delete task--------------------
app.delete("/tasks/:id", (req, res) => {
  const taskId = parseInt(req.params.id);

  getAllTasks((err, tasksList) => {
    if (err) return res.status(500).send("Error reading tasks");

    const updatedList = tasksList.filter((t) => t.id !== taskId);

    if (updatedList.length === tasksList.length) {
      return res.status(404).send("Task not found");
    }

    saveAllTasks(updatedList, (err) => {
      if (err) return res.status(500).send("Error deleting task");
      res.send("Task deleted successfully");
    });
  });
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
