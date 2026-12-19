const container = document.getElementById("popularMovies");
const message = document.getElementById("homeMessage");

function createMovieCard(movie) {
  const card = document.createElement("article");
  card.className = "movie-card swiper-slide";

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

  const button = document.createElement("button");
  button.textContent = "Add to watchlist";

  button.addEventListener("click", function () {
    saveMovie(movie, button);
  });

  card.appendChild(button);
  container.appendChild(card);
}

async function saveMovie(movie, button) {
  button.disabled = true;
  button.textContent = "Saving...";

  try {
    const response = await fetch("/api/watchlist", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tmdb_id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
        release_date: movie.release_date,
        overview: movie.overview,
        watched: false,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      button.textContent = "Added";
    } else {
      message.textContent = data.error;
      button.disabled = false;
      button.textContent = "Try again";
    }
  } catch (error) {
    message.textContent = "Could not save movie.";
    button.disabled = false;
    button.textContent = "Try again";
  }
}

async function loadPopularMovies() {
  message.textContent = "Loading movies...";

  try {
    const response = await fetch("/api/movies/popular");
    const movies = await response.json();

    if (!response.ok) {
      message.textContent = movies.error;
      return;
    }

    container.innerHTML = "";

    for (let i = 0; i < movies.length && i < 12; i++) {
      createMovieCard(movies[i]);
    }

    if (movies.length > 0) {
      if (window.Swiper) {
        new Swiper(".popular-swiper", {
          slidesPerView: 4,
          spaceBetween: 16,
          navigation: {
            nextEl: ".carousel-next",
            prevEl: ".carousel-prev",
          },
        });
      }

      message.textContent = "";
    } else {
      message.textContent = "No movies found.";
    }
  } catch (error) {
    message.textContent = "Could not load movies.";
  }
}

loadPopularMovies();
