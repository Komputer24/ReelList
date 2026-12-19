const express = require("express");
const dotenv = require("dotenv");
const { createClient } = require("@supabase/supabase-js");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("public"));

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY,
);

// Home page
app.get("/", function (req, res) {
  res.sendFile(__dirname + "/public/index.html");
});

// Get popular movies
app.get("/api/movies/popular", async function (req, res) {
  try {
    const response = await fetch("https://api.themoviedb.org/3/movie/popular", {
      headers: {
        Authorization: "Bearer " + process.env.TMDB_READ_ACCESS_TOKEN,
        accept: "application/json",
      },
    });

    const data = await response.json();

    if (response.ok) {
      res.json(data.results);
    } else {
      res.status(500).json({
        error: "Could not load popular movies.",
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search movies
app.get("/api/movies", async function (req, res) {
  try {
    const query = req.query.query;

    if (typeof query !== "string" || query.trim() === "") {
      return res.status(400).json({
        error: "Search query is required.",
      });
    }

    let url;

    if (query.toLowerCase() === "popular") {
      url = "https://api.themoviedb.org/3/movie/popular";
    } else {
      url =
        "https://api.themoviedb.org/3/search/movie?query=" +
        encodeURIComponent(query);
    }

    const response = await fetch(url, {
      headers: {
        Authorization: "Bearer " + process.env.TMDB_READ_ACCESS_TOKEN,
        accept: "application/json",
      },
    });

    const data = await response.json();

    if (response.ok) {
      res.json(data.results);
    } else {
      res.status(500).json({
        error: "Could not search movies.",
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get watchlist
app.get("/api/watchlist", async function (req, res) {
  try {
    const { data, error } = await supabase
      .from("watchlist")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      res.status(500).json({ error: error.message });
    } else {
      res.json(data);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add movie to watchlist
app.post("/api/watchlist", async function (req, res) {
  try {
    if (!req.body.tmdb_id || !req.body.title) {
      return res.status(400).json({
        error: "Movie ID and title are required.",
      });
    }

    const { data, error } = await supabase
      .from("watchlist")
      .upsert(
        {
          tmdb_id: req.body.tmdb_id,
          title: req.body.title,
          poster_path: req.body.poster_path,
          release_date: req.body.release_date,
          overview: req.body.overview,
          watched: false,
        },
        {
          onConflict: "tmdb_id",
        },
      )
      .select()
      .single();

    if (error) {
      res.status(500).json({ error: error.message });
    } else {
      res.status(201).json(data);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update watched status
app.patch("/api/watchlist/:id", async function (req, res) {
  try {
    if (typeof req.body.watched !== "boolean") {
      return res.status(400).json({
        error: "Watched status must be true or false.",
      });
    }

    const { data, error } = await supabase
      .from("watchlist")
      .update({
        watched: req.body.watched,
      })
      .eq("id", req.params.id)
      .select()
      .single();

    if (error) {
      res.status(500).json({ error: error.message });
    } else {
      res.json(data);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete movie
app.delete("/api/watchlist/:id", async function (req, res) {
  try {
    const { data, error } = await supabase
      .from("watchlist")
      .delete()
      .eq("id", req.params.id)
      .select()
      .single();

    if (error) {
      res.status(500).json({ error: error.message });
    } else {
      res.json(data);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
if (require.main === module) {
  app.listen(PORT, function () {
    console.log("ReelList is running at http://localhost:" + PORT);
  });
}

module.exports = app;
