const express = require('express');
const router = express.Router();
const Drawing = require('../models/Drawing');

// GET all drawings
router.get("/", async (req, res) => {
    try {
        const drawings = await Drawing.find().sort({ createdAt: -1 });
        res.json(drawings);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch drawings"});
    }
});

// POST a new drawing
router.post("/", async (req, res) => {
    try {
        const image = req.body.image || "";
        const site = req.body.site === "neocities" ? "neocities" : "github";

        // validate image data
        if (!image.startsWith("data:image/png;base64,")) {
            return res.status(400).json({ error: "Invalid image format" });
        }

        const newDrawing = await Drawing.create({ image, site });

        if (process.env.DISCORD_WEBHOOK_URL) {
            try {
                const userId = process.env.DISCORD_USER_ID;
                const ping = userId ? `<@${userId}> ` : "";

                const base64Data = image.replace(/^data:image\/png;base64,/, "");
                const buffer = Buffer.from(base64Data, 'base64');

                const formData = new FormData();
                formData.append("content", `${ping}🎨 **New Anon Drawing submitted!**`);

                const filename = `drawing-${Date.now()}.png`;

                const blob = new Blob([buffer], { type: 'image/png' });
                formData.append("file", blob, filename);

                await fetch(process.env.DISCORD_WEBHOOK_URL, {
                    method: 'POST',
                    body: formData
                });
            } catch (err) {
                console.error("Failed to send Discord webhook:", err);
            }
        }

        res.status(201).json(newDrawing);
    } catch (err) {
        res.status(500).json({ error: "Failed to create drawing" });
    }
});

// DELETE a drawing
router.delete("/:id", async (req, res) => {
    try {
        const password = req.headers("x-admin-password");

        if (!password || password !== process.env.ADMIN_PASSWORD) {
            return res.status(401).json({ error: "Unauthorized" });
        }

        const deleted = await Drawing.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: "Drawing not found" });
        }
        
        res.json({ success: true, deletedId: req.params.id });
    } catch (err) {
        res.status(500).json({ error: "Failed to delete drawing" });
    }
});

module.exports = router;