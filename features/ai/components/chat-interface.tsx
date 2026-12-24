"use client";

import type { UIMessage } from "ai";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useState, type FormEvent } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";




export function ChatInterface({
    conversationId,
    initialMessages
}: {
    conversationId: string;
    initialMessages: UIMessage[];
}) {
    const [input, setInput] = useState("");

    const {
        messages,
        sendMessage,
        status
    } = useChat({
        id: conversationId,
        messages: initialMessages,

        transport: new DefaultChatTransport({
            api: "/api/chat",

            prepareSendMessagesRequest: ({ id, messages }) => ({
                body: {
                    id,
                    message: messages[messages.length - 1]
                }
            })
        })
    });

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!input.trim()) return;

        sendMessage({
            text: input
        });

        setInput("");
    }

    return (
        <div className="flex h-full flex-col bg-[#0f0f0f] text-white">

            {/* Header */}
            <header className="flex h-16 items-center justify-between border-b border-white/10 px-6">

                <div>
                    <h1 className="text-lg font-semibold tracking-wide">
                        ApnaGPT
                    </h1>
                    <p className="text-xs text-gray-500">
                        Your AI Assistant
                    </p>
                </div>

                <div className="rounded-full border border-white/10 px-3 py-1 text-xs text-gray-400">
                    AI Assistant
                </div>

            </header>


            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-8">

                <div className="mx-auto flex max-w-3xl flex-col gap-8">

                    {/* Empty Chat */}
                    {messages.length === 0 && (
                        <div className="flex flex-1 flex-col items-center justify-center py-32 text-center">

                            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-blue-600 text-2xl font-bold shadow-lg shadow-purple-500/20">
                                A
                            </div>

                            <h2 className="mb-3 text-3xl font-semibold">
                                How can I help you today?
                            </h2>

                            <p className="max-w-md text-sm leading-6 text-gray-400">
                                Ask me anything. I am here to help you
                                learn, build and explore new ideas.
                            </p>

                        </div>
                    )}


                    {/* Messages */}
                    {messages.map((message) => {

                        const isUser = message.role === "user";

                        return (
                            <div
                                key={message.id}
                                className={`flex gap-4 ${
                                    isUser ? "justify-end" : "justify-start"
                                }`}
                            >

                                {/* AI Avatar */}
                                {!isUser && (
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 font-bold">
                                        A
                                    </div>
                                )}


                                {/* Message */}
                                <div
                                    className={`max-w-[85%] rounded-2xl px-5 py-3.5 ${
                                        isUser
                                            ? "rounded-br-sm bg-[#303030]"
                                            : "rounded-bl-sm bg-[#1b1b1b]"
                                    }`}
                                >

                                    <p className="mb-2 text-xs font-semibold text-gray-400">
                                        {isUser ? "You" : "ApnaGPT"}
                                    </p>

                                    <div className="space-y-3 text-[15px] leading-7 text-gray-100">

                                      {message.parts.map((part, index) =>
    part.type === "text" ? (
        <div
            key={index}
            className="prose prose-invert prose-sm max-w-none
            prose-headings:font-semibold
            prose-p:leading-7
            prose-pre:bg-[#111111]
            prose-pre:border prose-pre:border-white/10
            prose-code:text-purple-300
            prose-a:text-blue-400
            prose-li:marker:text-gray-500"
        >
           <ReactMarkdown
    remarkPlugins={[remarkGfm]}
    components={{
        code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || "");

            const code = String(children).replace(/\n$/, "");

            if (match) {
                return (
                    <div className="relative my-4 overflow-hidden rounded-xl border border-white/10">

                        {/* Code Header */}
                        <div className="flex items-center justify-between bg-[#252525] px-4 py-2">
                            <span className="text-xs text-gray-400">
                                {match[1]}
                            </span>

                            <button
                                onClick={() => navigator.clipboard.writeText(code)}
                                className="text-xs text-gray-300 hover:text-white"
                            >
                                Copy
                            </button>
                        </div>

                        {/* Code */}
                        <SyntaxHighlighter
                            language={match[1]}
                            style={oneDark}
                            PreTag="div"
                            customStyle={{
                                margin: 0,
                                borderRadius: 0,
                                background: "#171717",
                                padding: "16px"
                            }}
                        >
                            {code}
                        </SyntaxHighlighter>

                    </div>
                );
            }

            return (
                <code
                    className="rounded bg-white/10 px-1.5 py-0.5 text-purple-300"
                    {...props}
                >
                    {children}
                </code>
            );
        }
    }}
>
    {part.text}
</ReactMarkdown>
        </div>
    ) : null
)}

                                    </div>

                                </div>


                                {/* User Avatar */}
                                {isUser && (
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-700 font-semibold">
                                        U
                                    </div>
                                )}

                            </div>
                        );
                    })}


                    {/* Typing Indicator */}
                    {status === "streaming" && (
                        <div className="flex items-center gap-3">

                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 font-bold">
                                A
                            </div>

                            <div className="rounded-xl bg-[#1b1b1b] px-5 py-3 text-sm text-gray-400">
                                ApnaGPT is thinking...
                            </div>

                        </div>
                    )}

                </div>

            </div>


            {/* Input Area */}
            <div className="border-t border-white/10 bg-[#0f0f0f] px-4 py-5">

                <form
                    onSubmit={handleSubmit}
                    className="mx-auto flex max-w-3xl items-end gap-3 rounded-2xl border border-white/10 bg-[#1b1b1b] p-3 shadow-xl transition focus-within:border-purple-500/50"
                >

                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                e.currentTarget.form?.requestSubmit();
                            }
                        }}
                        placeholder="Message ApnaGPT..."
                        rows={1}
                        className="max-h-40 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-gray-500"
                    />

                    <button
                        type="submit"
                        disabled={status !== "ready" || !input.trim()}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-600 text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Send message"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M12 19V5" />
                            <path d="m5 12 7-7 7 7" />
                        </svg>
                    </button>

                </form>

                <p className="mt-3 text-center text-xs text-gray-600">
                    ApnaGPT can make mistakes. Check important information.
                </p>

            </div>

        </div>
    );
}