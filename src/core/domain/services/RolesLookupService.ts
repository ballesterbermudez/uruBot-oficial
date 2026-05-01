import { RoleInfo } from "../entities/RoleInfo";
import { GuildMemberRolesReader } from "../../ports/IGuildMemberRolesReader";

export class RolesLookupService {
  constructor(private readonly rolesReader: GuildMemberRolesReader) {}

  async findUserRoles(guildId: string, userId: string): Promise<RoleInfo[]> {
    return this.rolesReader.getRolesForMember(guildId, userId);
  }
}
