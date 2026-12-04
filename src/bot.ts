import "dotenv/config";
import { Bot } from "grammy";
import { BotContext } from "./types/bot-types";
import { startHandler } from "./handlers/start";
import { askDeepseek } from "./services/ai";
import { WeatherService, formatWeather } from "./services/weather.service";

const BOT_TOKEN = process.env.BOT_TOKEN;
const weatherService = new WeatherService(
  process.env.OPEN_WEATHER_MAP_API_KEY ?? "",
);

if (!BOT_TOKEN) {
  throw new Error("BOT_TOKEN is not set in .env file");
}

export const bot = new Bot<BotContext>(BOT_TOKEN);

bot.command("start", startHandler);
bot.command("w", async (ctx) => {
  const city = ctx.match.trim();

  if (!city) {
    await ctx.reply("Напишите город: /w Москва");
    return;
  }

  const weatherData = await weatherService.getCurrentWeather(city);
  const message = formatWeather(weatherData);

  await ctx.reply(message);
});

bot.catch((err) => {
  console.error("Bot error:", err.error);

  err.ctx
    .reply("Произошла ошибка при обработке запроса. Попробуйте позже.")
    .catch(console.error);
});
