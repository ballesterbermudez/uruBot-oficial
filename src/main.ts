import { Client, GatewayIntentBits, GuildMember, PartialGuildMember, Role } from "discord.js";
import { env } from "./config/env";
import { RolesLookupService } from "./core/domain/services/RolesLookupService";
import { RolesCommand } from "./features/roles/RolesCommand";
import { DiscordGuildMemberRolesReader } from "./infrastructure/discord/DiscordGuildMemberRolesReader";
import { DiscordMessageDispatcher } from "./infrastructure/discord/DiscordMessageDispatcher";
import { ConsoleLogger } from "./shared/logging/logger";
import { connectToMongo } from "./infrastructure/db/mongo";
import { RoleChangeRepository } from "./infrastructure/repositories/RoleChangeRepository";

const logger = new ConsoleLogger();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

const rolesReader = new DiscordGuildMemberRolesReader(client);
const rolesLookupService = new RolesLookupService(rolesReader);
const rolesCommand = new RolesCommand(rolesLookupService);

const messageDispatcher = new DiscordMessageDispatcher(env.commandPrefix, [rolesCommand], logger);

function formatRoleList(roles: Role[]): string {
  return roles
    .filter((role) => role.name !== "@everyone")
    .map((role) => `${role.name}(${role.id})`)
    .join(", ");
}

function logMemberRoleChanges(oldMember: GuildMember | PartialGuildMember, newMember: GuildMember | PartialGuildMember) {
  const oldRoleIds = new Set(oldMember.roles.cache.filter((role) => role.name !== "@everyone").map((role) => role.id));
  const newRoleIds = new Set(newMember.roles.cache.filter((role) => role.name !== "@everyone").map((role) => role.id));

  const addedRoles = [...newMember.roles.cache.values()].filter((role) => role.name !== "@everyone" && !oldRoleIds.has(role.id));
  const removedRoles = [...oldMember.roles.cache.values()].filter((role) => role.name !== "@everyone" && !newRoleIds.has(role.id));

  if (addedRoles.length > 0) {
    logger.info(
      `[ROLE ADD] ${newMember.user.tag} (${newMember.id}) -> ${formatRoleList(addedRoles) || "sin roles detectables"}`,
    );
  }

  if (removedRoles.length > 0) {
    logger.info(
      `[ROLE REMOVE] ${newMember.user.tag} (${newMember.id}) -> ${formatRoleList(removedRoles) || "sin roles detectables"}`,
    );
  }

  return { addedRoles, removedRoles };
}

function logRoleEdit(oldRole: Role, newRole: Role): void {
  const changes: string[] = [];

  if (oldRole.name !== newRole.name) {
    changes.push(`name: "${oldRole.name}" -> "${newRole.name}"`);
  }

  if (oldRole.hexColor !== newRole.hexColor) {
    changes.push(`color: ${oldRole.hexColor} -> ${newRole.hexColor}`);
  }

  if (oldRole.permissions.bitfield !== newRole.permissions.bitfield) {
    changes.push(`permissions: ${oldRole.permissions.bitfield} -> ${newRole.permissions.bitfield}`);
  }

  if (oldRole.hoist !== newRole.hoist) {
    changes.push(`hoist: ${oldRole.hoist} -> ${newRole.hoist}`);
  }

  if (oldRole.mentionable !== newRole.mentionable) {
    changes.push(`mentionable: ${oldRole.mentionable} -> ${newRole.mentionable}`);
  }

  if (changes.length > 0) {
    logger.info(`[ROLE UPDATE] ${newRole.guild.name} -> ${newRole.name} (${newRole.id}) | ${changes.join(" | ")}`);
  }
}

client.once("ready", () => {
  logger.info(`Bot conectado como ${client.user?.tag ?? "desconocido"}`);
  connectToMongo()
    .then(() => logger.info("Conectado a MongoDB"))
    .catch((err: unknown) => logger.error(`Error conectando a MongoDB: ${err instanceof Error ? err.message : String(err)}`));
});

client.on("messageCreate", async (message) => {
  await messageDispatcher.dispatch(message);
});

client.on("guildMemberUpdate", async (oldMember, newMember) => {
  const { addedRoles, removedRoles } = logMemberRoleChanges(oldMember, newMember) as {
    addedRoles: Role[];
    removedRoles: Role[];
  };

  if ((addedRoles && addedRoles.length > 0) || (removedRoles && removedRoles.length > 0)) {
    try {
      const currentRoles = [...newMember.roles.cache.values()]
        .filter((role) => role.name !== "@everyone")
        .map((r) => ({ id: r.id, name: r.name }));

      const avatarUrl = (newMember as GuildMember).displayAvatarURL
        ? (newMember as GuildMember).displayAvatarURL()
        : newMember.user && newMember.user.displayAvatarURL
        ? newMember.user.displayAvatarURL()
        : null;

      await RoleChangeRepository.upsertCurrentRoles({
        guildId: newMember.guild.id,
        userId: newMember.id,
        username: newMember.user.tag,
        avatarUrl,
        roles: currentRoles,
        lastUpdated: new Date(),
      });
    } catch (err) {
      logger.error(`No se pudo guardar roles actuales en DB: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
});

client.on("roleUpdate", (oldRole, newRole) => {
  logRoleEdit(oldRole, newRole);
});

client.login(env.discordToken).catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Error desconocido";
  logger.error(`No se pudo iniciar sesion en Discord: ${message}`);
  process.exit(1);
});
