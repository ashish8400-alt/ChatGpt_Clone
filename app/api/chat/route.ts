import { loadChatMessages, saveChatMessages } from "@/features/ai/actions/chat-store";
import { getChatModel, groq } from "@/features/ai/utils/model";
import { requireUser } from "@/features/auth/action/require-user";
import { prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import {
    createUIMessageStream,
    createUIMessageStreamResponse,
    type UIMessage
} from "ai";

export async function POST(req: Request) {
    try {
        // 1. Authentication
        // await auth.protect();
        const { userId } = await auth();

if (!userId) {
    return Response.json(
        {
            success: false,
            message: "Unauthorized. Please login first."
        },
        { status: 401 }
    );
}

        // 2. Get message and conversation ID
        const { message, id }: {
            message: UIMessage;
            id: string;
        } = await req.json();

        if (!message || !id) {
            return new Response("Missing message or conversation id", {
                status: 400
            });
        }

        // 3. Get logged-in user
        const user = await requireUser();

        // 4. Check conversation ownership
        const conversation = await prisma.conversation.findFirst({
            where: {
                id,
                userId: user.id
            }
        });

        if (!conversation) {
            return new Response("Conversation not found", {
                status: 404
            });
        }

        // 5. Load previous messages
        const previousMessages = await loadChatMessages(id);

        const alreadySaved = previousMessages.some(
            (storedMessage) => storedMessage.id === message.id
        );

        const messages = alreadySaved
            ? previousMessages
            : [...previousMessages, message];

        // 6. Save user message
        if (!alreadySaved) {
            await saveChatMessages(id, [message], {
                updateTitle: true
            });
        }

        // 7. Convert messages for Groq
        const groqMessages = messages.map((msg) => {
            const content = msg.parts
                .filter((part) => part.type === "text")
                .map((part) => part.text)
                .join("");

            return {
                role: msg.role as "user" | "assistant",
                content
            };
        });

        // 8. Add system prompt
        const systemPrompt =
            conversation.systemPrompt ??
            "You are ChaiGpt, a helpful assistant.";

        // 9. Create UI message stream
        const stream = createUIMessageStream({
            execute: async ({ writer }) => {

                const assistantMessageId = crypto.randomUUID();
                const textId = crypto.randomUUID();

                let assistantResponse = "";

                writer.write({
                    type: "start",
                    messageId: assistantMessageId
                });

                writer.write({
                    type: "text-start",
                    id: textId
                });

                try {
                    // 10. Groq streaming API
                    const response = await groq.chat.completions.create({
                        model: getChatModel(conversation.model),
                        messages: [
                            {
                                role: "system",
                                content: systemPrompt
                            },
                            ...groqMessages
                        ],
                        stream: true
                    });

                    // 11. Read streaming chunks
                    for await (const chunk of response) {
                        const content =
                            chunk.choices[0]?.delta?.content;

                        if (content) {
                            assistantResponse += content;

                            writer.write({
                                type: "text-delta",
                                id: textId,
                                delta: content
                            });
                        }
                    }

                    writer.write({
                        type: "text-end",
                        id: textId
                    });

                    // 12. Save assistant message
                    const assistantMessage: UIMessage = {
                        id: assistantMessageId,
                        role: "assistant",
                        parts: [
                            {
                                type: "text",
                                text: assistantResponse
                            }
                        ]
                    };

                    await saveChatMessages(id, [assistantMessage], {
                        updateTitle: false
                    });

                    writer.write({
                        type: "finish"
                    });

                } catch (error) {
                    console.error("Groq Streaming Error:", error);

                    writer.write({
                        type: "text-end",
                        id: textId
                    });

                    writer.write({
                        type: "finish"
                    });
                }
            }
        });

        return createUIMessageStreamResponse({
            stream
        });

    } catch (error) {
        console.error("Chat API Error:", error);

        return Response.json(
            {
                success: false,
                message: "Something went wrong"
            },
            {
                status: 500
            }
        );
    }
}