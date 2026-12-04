import "dotenv/config";
import { type WeatherResponse } from "../types/weather.response";

const windDirections = ["С", "СВ", "В", "ЮВ", "Ю", "ЮЗ", "З", "СЗ"];

function getWindDirection(deg: number): string {
  const index = Math.round(deg / 45) % 8;
  return windDirections[index];
}

function formatTime(
  unixSeconds: number,
  timezoneOffsetSeconds: number,
): string {
  const date = new Date((unixSeconds + timezoneOffsetSeconds) * 1000);

  return new Intl.DateTimeFormat("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(date);
}

export function formatWeather(data: WeatherResponse): string {
  const description = data.weather[0]?.description ?? "нет данных";
  const icon = data.weather[0]?.icon ?? "";
  const visibilityKm = data.visibility ? data.visibility / 1000 : null;
  console.log(data);
  return [
    `Погода в ${data.name}`,
    `Температура: ${data.main.temp.toFixed(1)}°C`,
    `Ощущается как: ${data.main.feels_like.toFixed(1)}°C`,
    `${description}`,
    "",
    `Ветер: ${data.wind.speed.toFixed(1)} м/с, ${getWindDirection(data.wind.deg)}`,
    `Влажность: ${data.main.humidity}%`,
    `Давление: ${data.main.pressure} гПа`,
    visibilityKm !== null ? `Видимость: ${visibilityKm.toFixed(1)} км` : null,
    `Облачность: ${data.clouds.all}%`,
    "",
    `Восход: ${formatTime(data.sys.sunrise, data.timezone)}`,
    `Закат: ${formatTime(data.sys.sunset, data.timezone)}`,
  ]
    .filter(Boolean)
    .join("\n");
}

// MARK: Weather Service
export class WeatherService {
  constructor(private readonly apiKey: string) {
    if (!apiKey) {
      throw new Error("OpenWeatherMap API key is required");
    }
  }

  async getCurrentWeather(
    city: string,
    signal?: AbortSignal,
  ): Promise<WeatherResponse> {
    const params = new URLSearchParams({
      q: city,
      appid: this.apiKey,
      units: "metric",
      lang: "ru",
    });

    const response = await fetch(
      `${process.env.WEATHER_API_URL}?${params.toString()}`,
      { signal },
    );

    if (!response.ok) {
      throw new Error(
        `Weather API error: ${response.status} ${response.statusText}`,
      );
    }

    return response.json() as Promise<WeatherResponse>;
  }
}
