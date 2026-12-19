# ReelList

## [Developer Manual](#developer-manual)

## Description

ReelList is a movie discovery and watchlist web application that allows users to browse popular movies and save them to a watchlist.

The application uses TMDB to retrieve movie information and Supabase to store watchlist data. Swiper.js is used for the movie carousel, and Chart.js displays watchlist stats.

## Target Browsers

ReelList is designed for desktop browsers, including:

- Google Chrome
- Mozilla Firefox
- Microsoft Edge

# Developer Manual

## 1. Installation

Install the required dependencies:

```bash
npm install
```

## 2. Environment Variables

Create a `.env` file in the root directory with the following variables:

- `SUPABASE_URL`: Supabase project URL
- `SUPABASE_KEY`: Supabase API key
- `TMDB_READ_ACCESS_TOKEN`: TMDB API Read Access Token

Don't commit the `.env` file to GitHub.

## 3. Database Setup

Create a table named `watchlist` in Supabase with the following columns:

| Column       | Data Type                              |
| ------------ | -------------------------------------- |
| id           | int8 (Primary Key, Identity)           |
| tmdb_id      | int8 (Unique, Not Null)                |
| title        | text (Not Null)                        |
| poster_path  | text                                   |
| release_date | text                                   |
| overview     | text                                   |
| watched      | bool (Default: false, Not Null)        |
| created_at   | timestamptz (Default: now(), Not Null) |

## 4. Running the Application

Start the server:

```bash
npm start
```

Open http://localhost:3000 in your browser.

## 5. API Endpoints

| Method | Endpoint            | Description                        |
| ------ | ------------------- | ---------------------------------- |
| GET    | /api/movies/popular | Retrieves popular movies from TMDB |
| GET    | /api/movies?query=  | Searches for movies                |
| GET    | /api/watchlist      | Retrieves saved movies             |
| POST   | /api/watchlist      | Adds a movie to the watchlist      |
| PATCH  | /api/watchlist/:id  | Updates a movie's watched status   |
| DELETE | /api/watchlist/:id  | Removes a movie from the watchlist |

## 6. Testing

1. Open the homepage and check that popular movies load
2. Open Discover and search for a movie
3. Add a movie to the watchlist
4. Mark a movie as watched or unwatched
5. Check that the chart updates
6. Remove a movie from the watchlist

## 7. Known Issues

- The watchlist is shared between all users
- Adding a movie that is already saved resets its watched status
- The application is designed for desktop browsers and may not display correctly on mobile devices

## 8. Future Development

- Add user accounts and individual watchlists
- Improve mobile compatibility
- Add movie search filtering options
