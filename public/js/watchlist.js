const container = document.getElementById("watchlistMovies");
const message = document.getElementById("watchlistMessage");

let chart;

function createMovieCard(movie) {
  const card = document.createElement("article");
  card.className = "movie-card";

  const poster = document.createElement("img");
  poster.className = "movie-poster";

  if (movie.poster_path) {
    poster.src = "https://image.tmdb.org/t/p/w500" + movie.poster_path;
  } else {
    poster.src = "https://placehold.co/500x750?text=No+Poster";
  }

  poster.alt = "Poster for " + movie.title;
  card.appendChild(poster);

  const title = document.createElement("h3");
  title.textContent = movie.title;
  card.appendChild(title);

  const details = document.createElement("p");

  if (movie.release_date) {
    details.textContent = movie.release_date.slice(0, 4);
  } else {
    details.textContent = "Unknown release date";
  }

  if (movie.vote_average !== undefined) {
    details.textContent +=
      " | Rating: " + Number(movie.vote_average).toFixed(1);
  }

  card.appendChild(details);

  const status = document.createElement("p");
  const toggle = document.createElement("button");

  if (movie.watched) {
    status.textContent = "Watched";
    toggle.textContent = "Mark unwatched";
  } else {
    status.textContent = "Not watched";
    toggle.textContent = "Mark watched";
  }

  card.appendChild(status);

  toggle.addEventListener("click", function () {
    updateMovie(movie, toggle);
  });

  card.appendChild(toggle);

  const remove = document.createElement("button");
  remove.textContent = "Remove";

  remove.addEventListener("click", function () {
    deleteMovie(movie.id, remove);
  });

  card.appendChild(remove);
  container.appendChild(card);
}

async function updateMovie(movie, button) {
  button.disabled = true;

  let watched;

  if (movie.watched) {
    watched = false;
  } else {
    watched = true;
  }

  try {
    const response = await fetch("/api/watchlist/" + movie.id, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        watched: watched,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      await loadWatchlist();
      button.disabled = false;
    } else {
      message.textContent = data.error;
      button.disabled = false;
    }
  } catch (error) {
    message.textContent = "Could not update movie.";
    button.disabled = false;
  }
}

async function deleteMovie(id, button) {
  button.disabled = true;

  try {
    const response = await fetch("/api/watchlist/" + id, {
      method: "DELETE",
    });

    const data = await response.json();

    if (response.ok) {
      await loadWatchlist();
      button.disabled = false;
    } else {
      message.textContent = data.error;
      button.disabled = false;
    }
  } catch (error) {
    message.textContent = "Could not remove movie.";
    button.disabled = false;
  }
}

function updateChart(watched, unwatched) {
  if (chart) {
    chart.destroy();
  }

  if (window.Chart) {
    chart = new Chart(document.getElementById("watchlistChart"), {
      type: "doughnut",
      data: {
        labels: ["Watched", "To watch"],
        datasets: [
          {
            data: [watched, unwatched],
            backgroundColor: ["#83b89a", "#f0c66e"],
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
      },
    });
  }
}

async function loadWatchlist() {
  message.textContent = "Loading watchlist...";

  try {
    const response = await fetch("/api/watchlist");
    const movies = await response.json();

    if (!response.ok) {
      message.textContent = movies.error;
      return;
    }

    container.innerHTML = "";

    let watched = 0;

    for (let i = 0; i < movies.length; i++) {
      createMovieCard(movies[i]);

      if (movies[i].watched) {
        watched++;
      }
    }

    const unwatched = movies.length - watched;

    document.getElementById("watchlistSummary").textContent =
      movies.length +
      " saved | " +
      watched +
      " watched | " +
      unwatched +
      " to watch";

    updateChart(watched, unwatched);

    if (movies.length === 0) {
      message.textContent = "Your watchlist is empty.";
    } else {
      message.textContent = "";
    }
  } catch (error) {
    message.textContent = "Could not load watchlist.";
  }
}

loadWatchlist();
