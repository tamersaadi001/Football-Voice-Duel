import { db, leaguesTable, teamsTable, playersTable } from "@workspace/db";

const leagues = [
  { name: "Premier League", country: "England", logoUrl: null },
  { name: "La Liga", country: "Spain", logoUrl: null },
  { name: "Bundesliga", country: "Germany", logoUrl: null },
  { name: "Serie A", country: "Italy", logoUrl: null },
  { name: "Ligue 1", country: "France", logoUrl: null },
  { name: "Champions League", country: "Europe", logoUrl: null },
];

const teams = [
  { name: "Manchester City", country: "England", leagueId: 1 },
  { name: "Arsenal", country: "England", leagueId: 1 },
  { name: "Liverpool", country: "England", leagueId: 1 },
  { name: "Chelsea", country: "England", leagueId: 1 },
  { name: "Manchester United", country: "England", leagueId: 1 },
  { name: "Tottenham", country: "England", leagueId: 1 },
  { name: "Real Madrid", country: "Spain", leagueId: 2 },
  { name: "Barcelona", country: "Spain", leagueId: 2 },
  { name: "Atletico Madrid", country: "Spain", leagueId: 2 },
  { name: "Bayern Munich", country: "Germany", leagueId: 3 },
  { name: "Borussia Dortmund", country: "Germany", leagueId: 3 },
  { name: "Bayer Leverkusen", country: "Germany", leagueId: 3 },
  { name: "Juventus", country: "Italy", leagueId: 4 },
  { name: "AC Milan", country: "Italy", leagueId: 4 },
  { name: "Inter Milan", country: "Italy", leagueId: 4 },
  { name: "Napoli", country: "Italy", leagueId: 4 },
  { name: "Paris Saint-Germain", country: "France", leagueId: 5 },
  { name: "Monaco", country: "France", leagueId: 5 },
];

const players = [
  // Premier League
  { name: "Erling Haaland", teamId: 1, leagueId: 1, nationality: "Norwegian", position: "ST", rating: 91, age: 24, playerNumber: 9 },
  { name: "Kevin De Bruyne", teamId: 1, leagueId: 1, nationality: "Belgian", position: "CM", rating: 91, age: 33, playerNumber: 17 },
  { name: "Phil Foden", teamId: 1, leagueId: 1, nationality: "English", position: "CAM", rating: 89, age: 24, playerNumber: 47 },
  { name: "Bukayo Saka", teamId: 2, leagueId: 1, nationality: "English", position: "RW", rating: 88, age: 23, playerNumber: 7 },
  { name: "Martin Odegaard", teamId: 2, leagueId: 1, nationality: "Norwegian", position: "CM", rating: 88, age: 26, playerNumber: 8 },
  { name: "Gabriel Martinelli", teamId: 2, leagueId: 1, nationality: "Brazilian", position: "LW", rating: 85, age: 23, playerNumber: 11 },
  { name: "Mohamed Salah", teamId: 3, leagueId: 1, nationality: "Egyptian", position: "RW", rating: 90, age: 32, playerNumber: 11 },
  { name: "Virgil van Dijk", teamId: 3, leagueId: 1, nationality: "Dutch", position: "CB", rating: 89, age: 33, playerNumber: 4 },
  { name: "Trent Alexander-Arnold", teamId: 3, leagueId: 1, nationality: "English", position: "RB", rating: 87, age: 26, playerNumber: 66 },
  { name: "Cole Palmer", teamId: 4, leagueId: 1, nationality: "English", position: "CAM", rating: 87, age: 22, playerNumber: 20 },
  { name: "Nicolas Jackson", teamId: 4, leagueId: 1, nationality: "Senegalese", position: "ST", rating: 82, age: 23, playerNumber: 15 },
  { name: "Marcus Rashford", teamId: 5, leagueId: 1, nationality: "English", position: "LW", rating: 83, age: 27, playerNumber: 10 },
  { name: "Bruno Fernandes", teamId: 5, leagueId: 1, nationality: "Portuguese", position: "CAM", rating: 85, age: 30, playerNumber: 8 },
  { name: "Harry Kane", teamId: 6, leagueId: 3, nationality: "English", position: "ST", rating: 90, age: 31, playerNumber: 9 },
  { name: "Son Heung-min", teamId: 6, leagueId: 1, nationality: "South Korean", position: "LW", rating: 87, age: 32, playerNumber: 7 },
  // La Liga
  { name: "Vinicius Jr", teamId: 7, leagueId: 2, nationality: "Brazilian", position: "LW", rating: 91, age: 24, playerNumber: 7 },
  { name: "Jude Bellingham", teamId: 7, leagueId: 2, nationality: "English", position: "CM", rating: 91, age: 21, playerNumber: 5 },
  { name: "Kylian Mbappe", teamId: 7, leagueId: 2, nationality: "French", position: "ST", rating: 93, age: 26, playerNumber: 9 },
  { name: "Luka Modric", teamId: 7, leagueId: 2, nationality: "Croatian", position: "CM", rating: 87, age: 39, playerNumber: 10 },
  { name: "Robert Lewandowski", teamId: 8, leagueId: 2, nationality: "Polish", position: "ST", rating: 89, age: 36, playerNumber: 9 },
  { name: "Pedri", teamId: 8, leagueId: 2, nationality: "Spanish", position: "CM", rating: 88, age: 22, playerNumber: 8 },
  { name: "Raphinha", teamId: 8, leagueId: 2, nationality: "Brazilian", position: "RW", rating: 86, age: 28, playerNumber: 11 },
  { name: "Ferran Torres", teamId: 8, leagueId: 2, nationality: "Spanish", position: "ST", rating: 82, age: 24, playerNumber: 7 },
  { name: "Antoine Griezmann", teamId: 9, leagueId: 2, nationality: "French", position: "CAM", rating: 86, age: 33, playerNumber: 7 },
  // Bundesliga
  { name: "Jamal Musiala", teamId: 10, leagueId: 3, nationality: "German", position: "CAM", rating: 90, age: 21, playerNumber: 42 },
  { name: "Leroy Sane", teamId: 10, leagueId: 3, nationality: "German", position: "LW", rating: 86, age: 29, playerNumber: 10 },
  { name: "Serge Gnabry", teamId: 10, leagueId: 3, nationality: "German", position: "RW", rating: 84, age: 29, playerNumber: 7 },
  { name: "Thomas Muller", teamId: 10, leagueId: 3, nationality: "German", position: "CAM", rating: 85, age: 35, playerNumber: 25 },
  { name: "Donyell Malen", teamId: 11, leagueId: 3, nationality: "Dutch", position: "RW", rating: 82, age: 25, playerNumber: 21 },
  { name: "Florian Wirtz", teamId: 12, leagueId: 3, nationality: "German", position: "CAM", rating: 89, age: 21, playerNumber: 10 },
  { name: "Granit Xhaka", teamId: 12, leagueId: 3, nationality: "Swiss", position: "CM", rating: 83, age: 32, playerNumber: 34 },
  // Serie A
  { name: "Federico Chiesa", teamId: 13, leagueId: 4, nationality: "Italian", position: "RW", rating: 83, age: 27, playerNumber: 7 },
  { name: "Dusan Vlahovic", teamId: 13, leagueId: 4, nationality: "Serbian", position: "ST", rating: 84, age: 24, playerNumber: 9 },
  { name: "Rafael Leao", teamId: 14, leagueId: 4, nationality: "Portuguese", position: "LW", rating: 87, age: 25, playerNumber: 10 },
  { name: "Christian Pulisic", teamId: 14, leagueId: 4, nationality: "American", position: "RW", rating: 83, age: 26, playerNumber: 11 },
  { name: "Lautaro Martinez", teamId: 15, leagueId: 4, nationality: "Argentinian", position: "ST", rating: 88, age: 27, playerNumber: 10 },
  { name: "Marcus Thuram", teamId: 15, leagueId: 4, nationality: "French", position: "ST", rating: 85, age: 27, playerNumber: 9 },
  { name: "Victor Osimhen", teamId: 16, leagueId: 4, nationality: "Nigerian", position: "ST", rating: 88, age: 25, playerNumber: 9 },
  { name: "Khvicha Kvaratskhelia", teamId: 16, leagueId: 4, nationality: "Georgian", position: "LW", rating: 88, age: 23, playerNumber: 77 },
  // PSG
  { name: "Achraf Hakimi", teamId: 17, leagueId: 5, nationality: "Moroccan", position: "RB", rating: 86, age: 26, playerNumber: 2 },
  { name: "Marco Asensio", teamId: 17, leagueId: 5, nationality: "Spanish", position: "RW", rating: 82, age: 28, playerNumber: 11 },
  { name: "Gianluigi Donnarumma", teamId: 17, leagueId: 5, nationality: "Italian", position: "GK", rating: 89, age: 25, playerNumber: 99 },
  // International stars
  { name: "Lionel Messi", teamId: null, leagueId: null, nationality: "Argentinian", position: "RW", rating: 94, age: 37, playerNumber: 10 },
  { name: "Cristiano Ronaldo", teamId: null, leagueId: null, nationality: "Portuguese", position: "ST", rating: 88, age: 39, playerNumber: 7 },
  { name: "Neymar Jr", teamId: null, leagueId: null, nationality: "Brazilian", position: "LW", rating: 87, age: 32, playerNumber: 10 },
  { name: "Karim Benzema", teamId: null, leagueId: null, nationality: "French", position: "ST", rating: 87, age: 36, playerNumber: 9 },
  { name: "Romelu Lukaku", teamId: null, leagueId: null, nationality: "Belgian", position: "ST", rating: 85, age: 31, playerNumber: 9 },
  { name: "Paulo Dybala", teamId: null, leagueId: null, nationality: "Argentinian", position: "CAM", rating: 85, age: 30, playerNumber: 21 },
  { name: "Ivan Toney", teamId: null, leagueId: null, nationality: "English", position: "ST", rating: 82, age: 28, playerNumber: 17 },
  { name: "Rodri", teamId: 1, leagueId: 1, nationality: "Spanish", position: "CDM", rating: 91, age: 28, playerNumber: 16 },
  { name: "Bernardo Silva", teamId: 1, leagueId: 1, nationality: "Portuguese", position: "CM", rating: 88, age: 30, playerNumber: 20 },
  { name: "Alisson Becker", teamId: 3, leagueId: 1, nationality: "Brazilian", position: "GK", rating: 89, age: 32, playerNumber: 1 },
  { name: "Ederson", teamId: 1, leagueId: 1, nationality: "Brazilian", position: "GK", rating: 88, age: 31, playerNumber: 31 },
  { name: "Declan Rice", teamId: 2, leagueId: 1, nationality: "English", position: "CDM", rating: 87, age: 26, playerNumber: 41 },
  { name: "Ruben Dias", teamId: 1, leagueId: 1, nationality: "Portuguese", position: "CB", rating: 88, age: 27, playerNumber: 3 },
  { name: "William Saliba", teamId: 2, leagueId: 1, nationality: "French", position: "CB", rating: 86, age: 23, playerNumber: 12 },
  { name: "Thibaut Courtois", teamId: 7, leagueId: 2, nationality: "Belgian", position: "GK", rating: 90, age: 32, playerNumber: 1 },
  { name: "Eder Militao", teamId: 7, leagueId: 2, nationality: "Brazilian", position: "CB", rating: 86, age: 26, playerNumber: 3 },
  { name: "Casemiro", teamId: 5, leagueId: 1, nationality: "Brazilian", position: "CDM", rating: 86, age: 32, playerNumber: 18 },
  { name: "David de Gea", teamId: null, leagueId: null, nationality: "Spanish", position: "GK", rating: 83, age: 34, playerNumber: 1 },
  { name: "Jan Oblak", teamId: 9, leagueId: 2, nationality: "Slovenian", position: "GK", rating: 88, age: 31, playerNumber: 13 },
  { name: "Wojciech Szczesny", teamId: 13, leagueId: 4, nationality: "Polish", position: "GK", rating: 84, age: 34, playerNumber: 1 },
  { name: "Marc-Andre ter Stegen", teamId: 8, leagueId: 2, nationality: "German", position: "GK", rating: 88, age: 32, playerNumber: 1 },
  { name: "Manuel Neuer", teamId: 10, leagueId: 3, nationality: "German", position: "GK", rating: 86, age: 38, playerNumber: 1 },
];

async function seed() {
  console.log("Seeding leagues...");
  const insertedLeagues = await db.insert(leaguesTable).values(leagues).onConflictDoNothing().returning();
  console.log(`Inserted ${insertedLeagues.length} leagues`);

  console.log("Seeding teams...");
  const insertedTeams = await db.insert(teamsTable).values(teams).onConflictDoNothing().returning();
  console.log(`Inserted ${insertedTeams.length} teams`);

  console.log("Seeding players...");
  const insertedPlayers = await db.insert(playersTable).values(players).onConflictDoNothing().returning();
  console.log(`Inserted ${insertedPlayers.length} players`);

  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
