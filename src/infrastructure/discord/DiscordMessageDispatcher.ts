import { Message } from "discord.js";
import { MessageCommand } from "../../core/application/commands/IMessageCommand";
import { Logger } from "../../shared/logging/logger";

export class DiscordMessageDispatcher {
  private readonly commandMap: Map<string, MessageCommand>;

  constructor(
    private readonly commandPrefix: string,
    commands: MessageCommand[],
    private readonly logger: Logger,
  ) {
    this.commandMap = new Map(commands.map((command) => [command.name, command]));
  }

  async dispatch(message: Message): Promise<void> {
    if (message.author.bot) {
      return;
    }

    if (!message.content.startsWith(this.commandPrefix)) {
      return;
    }

    const withoutPrefix = message.content.slice(this.commandPrefix.length).trim();
    const [commandName, ...args] = withoutPrefix.split(/\s+/);

    if (!commandName) {
      return;
    }

    const command = this.commandMap.get(commandName.toLowerCase());

    if (!command) {
      return;
    }

    try {
      await command.execute(message, args);
    } catch (error) {
      const messageText = error instanceof Error ? error.message : "Error desconocido";
      this.logger.error(`Error ejecutando comando ${command.name}: ${messageText}`);
      await message.reply("Ocurrio un error procesando el comando.");
    }
  }
}
