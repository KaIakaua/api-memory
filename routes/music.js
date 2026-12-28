const express = require("express");
const router = express.Router();
const ytSearch = require("yt-search");

// GET /api/music/search?q=song name
router.get("/search", async (req, res) => {
    const query = (req.query.q || "").trim();
    if (!query) return res.json([]);

    try {
        const search = await ytSearch(query);
        const results = search.videos.slice(0, 5).map((v) => ({
            title: v.title,
            artist: v.author.name,
            cover: v.thumbnail,
            url: v.url,
            platform: "youtube",
        }));

        res.json(results);
    } catch (err) {
        console.error("Music search error:", err);
        res.status(500).json({ error: "Failed to search songs" });
    }
});

module.exports = router;