import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config({
    path: "../../.env"
});

export const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

export function getChatModel(modelId?: string | null) {
    return modelId || "openai/gpt-oss-120b";
}


const model = getChatModel();

const response = await groq.chat.completions.create({
    model,
    messages: [
        {
            role: "user",
            content: "Hello"
        }
    ]
});

console.log(response.choices[0].message.content);