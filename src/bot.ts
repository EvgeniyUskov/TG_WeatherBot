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
// bot.command("w", WeatherService);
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

async function main(): Promise<void> {
  try {
    const weather = await weatherService.getCurrentWeather("Novosibirsk");
    const weatherData = await weatherService.getCurrentWeather(city);
    const message = formatWeather(weatherData);

    await ctx.reply(message);

    console.log({
      city: weather.name,
      country: weather.sys.country,
      temperature: weather.main.temp,
      feelsLike: weather.main.feels_like,
      description: weather.weather[0]?.description,
      humidity: weather.main.humidity,
      windSpeed: weather.wind.speed,
    });
  } catch (error) {
    console.error("Failed to fetch weather:", error);
  }
}

main();

bot.catch((err) => {
  console.error("Bot error:", err.error);

  err.ctx
    .reply("Произошла ошибка при обработке запроса. Попробуйте позже.")
    .catch(console.error);
});
