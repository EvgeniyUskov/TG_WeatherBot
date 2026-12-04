import { BotContext } from "../types/bot-types";

export async function startHandler(ctx: BotContext) {
  await ctx.reply(
    `
  Привет! Это бот, показывающий погоду
    /w - погода в точке
  `,
  );
}
