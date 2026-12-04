import "dotenv/config";
import OpenAI from "openai";

const deepseek_client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: "https://api.deepseek.com",
});

const SYSTEM_PROMPT = "называй меня мой господин";

export async function askDeepseek(message: string): Promise<string> {
  console.log("message: {message}");

  const response = await deepseek_client.chat.completions.create({
    model: "deepseek-chat",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: message },
    ],
  });

  console.log("message: {message}");
  return response.choices[0]?.message?.content ?? "Не удалось получить ответ.";
}
