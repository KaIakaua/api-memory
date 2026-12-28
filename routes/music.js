const express = require("express");
const router = express.Router();
const ytSearch = require("yt-search");

let spotifyToken = null;
let spotifyTokenExpires = 0;

async function getSpotifyToken() {
    if (spotifyToken && Date.now() < spotifyTokenExpires) {
        return spotifyToken;
    }

    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
        throw new Error("Spotify credentials missing in .env");
    }

    const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const res = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: "grant_type=client_credentials",
    });

    if (!res.ok) throw new Error("Failed to get Spotify token");
    const data = await res.json();
    spotifyToken = data.access_token;
    spotifyTokenExpires = Date.now() + (data.expires_in - 60) * 1000;
    return spotifyToken;
}

// GET /api/music/search?q=song&platform=youtube|spotify
router.get("/search", async (req, res) => {
    const query = (req.query.q || "").trim();
    const platform = req.query.platform === "spotify" ? "spotify" : "youtube";
    if (!query) return res.json([]);

    try {
        if (platform === "spotify") {
            const token = await getSpotifyToken();
            const url = `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=5`;
            const response = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await response.json();

            const results = (data.tracks?.items || []).map((track) => ({
                title: track.name,
                artist: track.artists.map((a) => a.name).join(", "),
                cover: track.album.images[0]?.url || "",
                url: track.external_urls.spotify,
                platform: "spotify",
            }));
            return res.json(results);
        }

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