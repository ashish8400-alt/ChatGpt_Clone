import React from "react";
import { getConversation } from "@/features/conversation/actions/conversation-actions";
import { loadChatMessages } from "@/features/ai/actions/chat-store";
import { ChatInterface } from "@/features/ai/components/chat-interface";
import { notFound } from "next/navigation";

type ConversationPageProps = {
    params: Promise<{ id: string }>;
};

const page = async ({ params }: ConversationPageProps) => {
    const { id } = await params;

    try {
        await getConversation(id);
    } catch {
        notFound();
    }

    const initialMessages = await loadChatMessages(id);

    return (
        <ChatInterface
            conversationId={id}
            initialMessages={initialMessages}
        />
    );
};

export default page;