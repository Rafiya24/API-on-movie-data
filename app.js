const express = require("express");
const { open } = require("sqlite");
const sqlite3 = require("sqlite3");
const path = require("path");

const app = express();
app.use(express.json());

const dbPath = path.join(__dirname, "moviesData.db");
let db = null;

const initializeDBAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });
    app.listen(3000, () => {
      console.log("Server Running on http://localhost:3000");
    });
  } catch (e) {
    console.log(e.message);
    process.exit(1);
  }
};

initializeDBAndServer();

//Get movies names
app.get("/movies/", async (request, response) => {
  const getMovieNamesQuery = `SELECT movie_name FROM movie`;
  const moviesNamesList = await db.all(getMovieNamesQuery);
  const result = moviesNamesList.map((each) => ({
    movieName: each.movie_name,
  }));
  response.send(result);
});

//Creating movie
app.post("/movies/", async (request, response) => {
  const movieDetails = request.body;
  const { directorId, movieName, leadActor } = movieDetails;
  const createMovieQuery = `INSERT INTO movie
    (director_id,movie_name,lead_actor)
    VALUES(
        ${directorId},'${movieName}','${leadActor}')`;
  const dbResponse = await db.run(createMovieQuery);
  response.send("Movie Successfully Added");
});

//get movie
app.get("/movies/:movieId/", async (request, response) => {
  const { movieId } = request.params;
  const getMovieQuery = `SELECT * FROM movie WHERE movie_id = ${movieId};`;
  const dbResponse = await db.get(getMovieQuery);
  const result = {
    movieId: dbResponse.movie_id,
    directorId: dbResponse.director_id,
    movieName: dbResponse.movie_name,
    leadActor: dbResponse.lead_actor,
  };
  response.send(result);
});

//update movie details
app.put("/movies/:movieId/", async (request, response) => {
  const { movieId } = request.params;
  const movieDetails = request.body;
  const { directorId, movieName, leadActor } = movieDetails;
  const updateMovieQuery = `UPDATE movie SET director_id = ${directorId},
  movie_name = '${movieName}',lead_actor = '${leadActor}'`;
  const dbResponse = await db.run(updateMovieQuery);
  response.send("Movie Details Updated");
});

//Delete movie
app.delete("/movies/:movieId/", async (request, response) => {
  const { movieId } = request.params;
  const deleteMovieQuery = `DELETE FROM movie WHERE movie_id = ${movieId}`;
  const dbResponse = await db.run(deleteMovieQuery);
  response.send("Movie Removed");
});

//Get directors
app.get("/directors/", async (request, response) => {
  const getDirectorsQuery = `SELECT * FROM director`;
  const dbResponse = await db.all(getDirectorsQuery);
  const result = dbResponse.map((each) => ({
    directorId: each.director_id,
    directorName: each.director_name,
  }));
  response.send(result);
});

//GET movies of one director
app.get("/directors/:directorId/movies/", async (request, response) => {
  const { directorId } = request.params;
  const getDirectorMoviesQuery = `SELECT movie_name FROM movie WHERE director_id=${directorId}`;
  const dbResponse = await db.all(getDirectorMoviesQuery);
  const result = dbResponse.map((eachMovie) => ({
    movieName: eachMovie.movie_name,
  }));
  response.send(result);
});

module.exports = app;
