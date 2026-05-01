import { getDb } from "../db/mongo";

export interface RoleRef {
  id: string;
  name: string;
}

export interface UserRolesDocument {
  guildId: string;
  userId: string;
  username?: string;
  avatarUrl?: string | null;
  roles: RoleRef[];
  lastUpdated: Date;
}

export class RoleChangeRepository {
  /**
   * Upsert the current roles for a member. Ensures a single document per guildId+userId.
   */
  static async upsertCurrentRoles(doc: UserRolesDocument): Promise<void> {
    const db = getDb();
    await db.collection("member_roles").updateOne(
      { guildId: doc.guildId, userId: doc.userId },
      { $set: { username: doc.username, avatarUrl: doc.avatarUrl, roles: doc.roles, lastUpdated: doc.lastUpdated } },
      { upsert: true },
    );
  }
}
