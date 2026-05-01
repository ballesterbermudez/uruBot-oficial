import { Message } from "discord.js";

export interface MessageCommand {
  readonly name: string;
  execute(message: Message, args: string[]): Promise<void>;
}
