import dotenv from "dotenv";

dotenv.config();

const token = process.env.DISCORD_TOKEN;
const prefix = process.env.COMMAND_PREFIX ?? "$";
const dbUri = process.env.DB_URI;
const dbName = process.env.DB_NAME;

if (!token) {
  throw new Error("Falta DISCORD_TOKEN en variables de entorno.");
}

if (!dbUri) {
  throw new Error("Falta DB_URI en variables de entorno.");
}

if (!dbName) {
  throw new Error("Falta DB_NAME en variables de entorno.");
}

export const env = {
  discordToken: token,
  commandPrefix: prefix,
  dbUri,
  dbName,
};
