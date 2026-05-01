import { Client, GatewayIntentBits } from "discord.js";
import { env } from "../config/env";
import { connectToMongo, closeMongo } from "../infrastructure/db/mongo";
import { RoleChangeRepository } from "../infrastructure/repositories/RoleChangeRepository";
import { ConsoleLogger } from "../shared/logging/logger";

const logger = new ConsoleLogger();

async function runMigration(): Promise<void> {
  const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] });

  client.once("ready", async () => {
    logger.info(`Conectado a Discord como ${client.user?.tag}`);

    try {
      await connectToMongo();
      logger.info("Conectado a MongoDB");
    } catch (err) {
      logger.error(`No se pudo conectar a MongoDB: ${err instanceof Error ? err.message : String(err)}`);
      process.exitCode = 1;
      await client.destroy();
      return;
    }

    const guilds = client.guilds.cache;
    logger.info(`Encontradas ${guilds.size} guild(s). Iniciando migración...`);

    for (const [, guild] of guilds) {
      logger.info(`Procesando guild: ${guild.name} (${guild.id})`);
      try {
        // Obtener todos los miembros (puede necesitar intents/privilegios)
        const members = await guild.members.fetch();
        logger.info(`Miembros obtenidos: ${members.size}`);

        let processed = 0;

        for (const [, member] of members) {
          if (member.user.bot) continue;

          const roles = [...member.roles.cache.values()]
            .filter((r) => r.name !== "@everyone")
            .map((r) => ({ id: r.id, name: r.name }));

          const avatarUrl = member.displayAvatarURL ? member.displayAvatarURL() : member.user.displayAvatarURL ? member.user.displayAvatarURL() : null;

          try {
            await RoleChangeRepository.upsertCurrentRoles({
              guildId: guild.id,
              userId: member.id,
              username: member.user.tag,
              avatarUrl,
              roles,
              lastUpdated: new Date(),
            });
          } catch (err) {
            logger.error(`Fallo al persistir ${member.user.tag} (${member.id}): ${err instanceof Error ? err.message : String(err)}`);
          }

          processed++;
          if (processed % 50 === 0) logger.info(`Procesados ${processed}/${members.size} miembros en ${guild.name}`);
        }

        logger.info(`Terminada guild ${guild.name}. Miembros procesados: ${processed}`);
      } catch (err) {
        logger.error(`Error obteniendo miembros de ${guild.id}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    logger.info("Migración finalizada. Cerrando conexiones...");
    await closeMongo();
    await client.destroy();
    process.exit(0);
  });

  client.login(env.discordToken).catch((err) => {
    logger.error(`No se pudo iniciar sesión en Discord: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  });
}

runMigration().catch((err) => {
  logger.error(`Error en migración: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
