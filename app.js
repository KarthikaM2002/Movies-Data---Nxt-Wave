const express = require('express')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const path = require('path')

const databasePath = path.join(__dirname, 'moviesData.db')

const app = express()

app.use(express.json())

let database = null

const initializeDbAndServer = async () => {
  try {
    database = await open({
      filename: databasePath,
      driver: sqlite3.Database,
    })

    app.listen(3000, () =>
      console.log('Server running at http://localhost:3000'),
    )
  } catch (error) {
    console.log(`DB Error: ${error.message}`)
    process.exit(1)
  }
}

initializeDbAndServer()
const movieObjectToResponseObject = dbObject => {
  return {
    movieId: dbObject.movie_id,
    directorId: dbObject.director_id,
    movieName: dbObject.movie_name,
    leadActor: dbObject.lead_actor,
  }
}

const directorObjectToResponseObject = dbObject => {
  return {
    directorId: dbObject.director_id,
    directorName: dbObject.director_name,
  }
}

//API 1

app.get('/movies', async (request, response) => {
  const getMovieQuery = `
  SELECT *
  FROM 
     movie;  
  `
  const movieList = await database.all(getMovieQuery)
  response.send(movieList.map(movie => ({movieName: movie.movie_name})))
})

//API 2

app.post('/movies', async (request, response) => {
  const {directorId, movieName, leadActor} = request.body
  const addMovieQuery = `
     INSERT INTO movie (director_id, movie_name, lead_actor)
     VALUES (${directorId}, '${movieName}', '${leadActor}');
  `

  await database.run(addMovieQuery)
  response.send('Movie Successfully Added')
})

//API 3

app.get('/movies/:movieId', async (request, response) => {
  const {movieId} = request.params
  const getMovieQuery = `
     SELECT 
         *
      FROM 
         movie
      WHERE
         movie_id = ${movieId};

  `
  const movie = await database.get(getMovieQuery)
  response.send(movieObjectToResponseObject(movie))
})

// API 4
app.put('/movies/:movieId', async (request, response) => {
  const {directorId, movieName, leadActor} = request.body
  const {movieId} = request.params

  const updateMovieQuery = `
     UPDATE
        movie
     SET 
        director_id = ${directorId},
        movie_name = '${movieName}',
        lead_actor = '${leadActor}'
      WHERE
         movie_id = ${movieId}; 
   `

  await database.run(updateMovieQuery)
  response.send('Movie Details Updated')
})

//API 5

app.delete('/movies/:movieId', async (request, response) => {
  const {movieId} = request.params
  const deleteMovieQuery = `
    DELETE FROM 
      movie
    WHERE
      movie_id = ${movieId};
  `
  await database.run(deleteMovieQuery)
  response.send('Movie Removed')
})

//API 6

app.get('/directors/', async (request, response) => {
  const getDirectorQuery = `
     SELECT 
       *
    FROM 
       director ;
  `
  const directorList = await database.all(getDirectorQuery)
  response.send(
    directorList.map(director => directorObjectToResponseObject(director)),
  )
})

//API 7

app.get('/directors/:directorId/movies/', async (request, response) => {
  const {directorId} = request.params
  const specificDirectorMovieQuery = `
    SELECT 
      movie_name
    FROM 
      movie
    WHERE 
      director_id = ${directorId};
  `

  const specificList = await database.all(specificDirectorMovieQuery)
  response.send(specificList.map(movie => ({movieName: movie.movie_name})))
})

module.exports = app
