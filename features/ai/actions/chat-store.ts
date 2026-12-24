import { prisma } from "@/lib/db";
import type { UIMessage } from "ai";

export async function loadChatMessages(
    conversationId: string
): Promise<UIMessage[]> {

    const messages = await prisma.message.findMany({
        where: {
            conversationId
        },
        orderBy: {
            createdAt: "asc"
        }
    });

    return messages.map((message) => ({
        id: message.id,
        role: message.role.toLowerCase() as UIMessage["role"],
        parts: message.parts
            ? (message.parts as UIMessage["parts"])
            : [
                {
                    type: "text" as const,
                    text: message.content
                }
            ]
    }));
}


export async function saveChatMessages(
    conversationId: string,
    messages: UIMessage[],
    options?: {
        updateTitle?: boolean;
    }
) {

    for (const message of messages) {

        const content = message.parts
            .filter((part) => part.type === "text")
            .map((part) => part.text)
            .join("");

        const role = message.role.toUpperCase() as
            "USER" | "ASSISTANT" | "SYSTEM";

        await prisma.message.upsert({
            where: {
                id: message.id
            },

            create: {
                id: message.id,
                conversationId,
                role,
                content,
                parts: JSON.parse(JSON.stringify(message.parts)),
                status: "COMPLETE"
            },

            update: {
                content,
                parts: JSON.parse(JSON.stringify(message.parts)),
                status: "COMPLETE"
            }
        });
    }

    const firstUserMessage = messages.find(
        (message) => message.role === "user"
    );

    const title = firstUserMessage?.parts
        .filter((part) => part.type === "text")
        .map((part) => part.text)
        .join("")
        .slice(0, 50);

    await prisma.conversation.update({
        where: {
            id: conversationId
        },
        data: {
            lastMessageAt: new Date(),

            ...(options?.updateTitle !== false && title
                ? { title }
                : {})
        }
    });
}