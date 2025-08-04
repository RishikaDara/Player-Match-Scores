const express = require('express')
const path = require('path')

const {open} = require('sqlite')
const sqlite3 = require('sqlite3')

const app = express()
app.use(express.json())

const dbPath = path.join(__dirname, 'cricketMatchDetails.db')

let db = null
const intializeDBAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('Server Running at http://localhost:3000')
    })
  } catch (e) {
    console.log(`DB Error : ${e.message}`)
    process.exit(1)
  }
}
intializeDBAndServer()

app.get('/players/', async (request, response) => {
  const getPlayersQuery = `
        SELECT
            player_id AS playerId,
            player_name AS playerName
        FROM 
            player_details;
    `
  const players = await db.all(getPlayersQuery)
  response.send(players)
})

app.get('/players/:playersId/', async (request, response) => {
  const {playerId} = request.params
  const getPlayerQuery = `
        SELECT
            player_id AS playerId,
            player_name AS playerName
        FROM
            player_details
        WHERE
            player_id = ${playerId};
    `
  const player = await db.get(getPlayerQuery)
  response.send(player)
})

app.put('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const playerDetails = request.body
  const {playerName} = playerDetails
  const updatePlayerDetailsQuery = `
        UPDATE
            player_details
        SET
            player_name = '${playerName}'
        WHERE
            player_id = ${playerId};
    `
  await db.run(updatePlayerDetailsQuery)
  response.send('Player Details Updated')
})

app.get('/matches/:matchId/', async (request, response) => {
  const {matchId} = request.params
  const getMatchDetailsQuery = `
        SELECT
            match_id AS matchId,
            match,
            year
        FROM
            match_details
        WHERE
            match_id = ${matchId};
    `
  const matchDetails = await db.get(getMatchDetailsQuery)
  response.send(matchDetails)
})

app.get('/players/:playerId/matches', async (request, response) => {
  const {playerId} = request.params
  const playerMatchQuery = `
        SELECT
            match_details.match_id AS matchId,
            match_details.match,
            match_details.year
        FROM
            match_details INNER JOIN player_match_score
            ON match_details.match_id = player_match_score.match_id
        WHERE
            player_match_score.player_id = ${playerId}
    `
  const playerMatches = await db.all(playerMatchQuery)
  response.send(playerMatches)
})

app.get('/matches/:matchId/players', async (request, response) => {
  const {matchId} = request.params
  const specificMatchQuery = `
        SELECT
            player_details.player_id AS playerId,
            player_details.player_name AS playerName
        FROM
            player_details INNER JOIN player_match_score
            ON player_details.player_id = player_match_score.player_id
        WHERE
            player_match_score.match_id = ${matchId};
    `
  const playerList = await db.all(specificMatchQuery)
  response.send(playerList)
})

app.get('/players/:playerId/playerScores', async (request, response) => {
  const {playerId} = request.params
  const getStatsOfPlayerQuery = `
        SELECT
            player_details.player_id AS playerId,
            player_details.player_name AS playerName,
            SUM(player_match_score.score) AS totalScore,
            SUM(player_match_score.fours) AS totalFours,
            SUM(player_match_score.sixes) AS totalSixes
        FROM
            player_details INNER JOIN player_match_score
            ON player_details.player_id = player_match_score.player_id
        WHERE
            player_details.player_id = ${playerId};
    `
  const statsOfPlayer = await db.get(getStatsOfPlayerQuery)
  response.send(statsOfPlayer)
})

module.exports = app
