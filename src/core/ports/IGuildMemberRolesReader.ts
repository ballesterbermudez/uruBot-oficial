import { RoleInfo } from "../domain/entities/RoleInfo";

export interface GuildMemberRolesReader {
  getRolesForMember(guildId: string, userId: string): Promise<RoleInfo[]>;
}
