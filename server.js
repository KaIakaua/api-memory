require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "5mb" }));

// Test route
app.get("/", (req, res) => {
    res.json({ message: "API is running" });
})

const messagesRouter = require("./routes/messages");
app.use("/api/messages", messagesRouter);
const drawingsRouter = require("./routes/drawings");
app.use("/api/drawings", drawingsRouter);

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("Connected to MongoDB");
        const port = process.env.PORT || 3000;
        app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
        });
    })
    .catch((err) => {
        console.error("Error connecting to MongoDB:", err);
    });
    
const musicRoutes = require("./routes/music");
app.use("/api/music", musicRoutes);

