import { Message } from "discord.js";
import { MessageCommand } from "../../core/application/commands/IMessageCommand";
import { RoleInfo } from "../../core/domain/entities/RoleInfo";
import { RolesLookupService } from "../../core/domain/services/RolesLookupService";

export class RolesCommand implements MessageCommand {
  readonly name = "roles";

  constructor(private readonly rolesLookupService: RolesLookupService) {}

  async execute(message: Message, args: string[]): Promise<void> {
    if (!message.guild) {
      await message.reply("Este comando solo funciona dentro de un servidor.");
      return;
    }

    const userId = args[0];

    if (!userId) {
      await message.reply("Uso correcto: $roles <idUsuario>");
      return;
    }

    if (!/^\d{17,20}$/.test(userId)) {
      await message.reply("El ID de usuario no parece valido.");
      return;
    }

    let roles: RoleInfo[];

    try {
      roles = await this.rolesLookupService.findUserRoles(message.guild.id, userId);
    } catch {
      await message.reply(
        "No pude obtener los roles de ese usuario. Verifica que exista en este servidor y que el bot tenga permisos.",
      );
      return;
    }

    if (roles.length === 0) {
      await message.reply(`El usuario ${userId} no tiene roles asignados.`);
      return;
    }

    const rolesFormatted = roles.map((role) => `- ${role.name} (${role.id})`).join("\n");

    await message.reply(`Roles de ${userId}:\n${rolesFormatted}`);
  }
}
