import { Client } from "discord.js";
import { RoleInfo } from "../../core/domain/entities/RoleInfo";
import { GuildMemberRolesReader } from "../../core/ports/IGuildMemberRolesReader";

export class DiscordGuildMemberRolesReader implements GuildMemberRolesReader {
  constructor(private readonly client: Client) {}

  async getRolesForMember(guildId: string, userId: string): Promise<RoleInfo[]> {
    const guild = await this.client.guilds.fetch(guildId);
    const member = await guild.members.fetch(userId);

    return member.roles.cache
      .filter((role) => role.name !== "@everyone")
      .map((role) => ({ id: role.id, name: role.name }));
  }
}
