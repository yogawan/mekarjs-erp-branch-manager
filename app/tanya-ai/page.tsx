// @/app/tanya-ai/page.tsx
"use client";

import Sidebar from "@/components/Sidebar";
import { askGroq, askGemini } from "@/lib/actions/ai";
import type { Message, AIProvider } from "@/types/ai";
import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles } from "lucide-react";

const TanyaAIPage = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [provider, setProvider] = useState<AIProvider>("groq");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: input.trim(),
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setIsLoading(true);
        setError(null);

        try {
            const response =
                provider === "groq"
                    ? await askGroq(userMessage.content)
                    : await askGemini(userMessage.content);

            const aiMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: "ai",
                content: response.responseMekarJSLLM,
                timestamp: new Date(),
                provider: provider,
            };

            setMessages((prev) => [...prev, aiMessage]);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Terjadi kesalahan saat menghubungi AI",
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex">
            <Sidebar />
            <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col h-screen">
                {/* Header */}
                <div className="mb-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
                                <Sparkles className="w-8 h-8 text-primary" />
                                Tanya AI MekarJS
                            </h1>
                            <p className="text-gray-600 mt-1">
                                Ajukan pertanyaan kepada AI Assistant
                            </p>
                        </div>

                        {/* AI Provider Toggle */}
                        <div className="flex gap-2 bg-white p-1 rounded-full">
                            <button
                                onClick={() => setProvider("groq")}
                                className={`px-4 py-2 rounded-full transition-all ${provider === "groq"
                                    ? "bg-primary text-white"
                                    : "text-gray-600 hover:bg-gray-100"
                                    }`}
                            >
                                Groq
                            </button>
                            <button
                                onClick={() => setProvider("gemini")}
                                className={`px-4 py-2 rounded-full transition-all ${provider === "gemini"
                                    ? "bg-primary text-white"
                                    : "text-gray-600 hover:bg-gray-100"
                                    }`}
                            >
                                Gemini
                            </button>
                        </div>
                    </div>
                </div>

                {/* Messages Container */}
                <div className="flex-1 bg-white rounded-3xl p-6 mb-4 overflow-y-auto">
                    {messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center">
                            <Bot className="w-16 h-16 text-gray-300 mb-4" />
                            <h3 className="text-xl font-semibold text-gray-700 mb-2">
                                Mulai Percakapan
                            </h3>
                            <p className="text-gray-500">
                                Ajukan pertanyaan apa saja kepada AI Assistant
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {messages.map((message) => (
                                <div
                                    key={message.id}
                                    className={`flex gap-3 ${message.role === "user"
                                        ? "justify-end"
                                        : "justify-start"
                                        }`}
                                >
                                    {message.role === "ai" && (
                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                                            <Bot className="w-5 h-5 text-white" />
                                        </div>
                                    )}
                                    <div
                                        className={`max-w-[70%] rounded-2xl px-4 py-3 ${message.role === "user"
                                            ? "bg-primary text-white"
                                            : "bg-gray-100 text-gray-800"
                                            }`}
                                    >
                                        <p className="whitespace-pre-wrap">
                                            {message.content}
                                        </p>
                                        {message.provider && (
                                            <p className="text-xs mt-2 opacity-70">
                                                via {message.provider}
                                            </p>
                                        )}
                                    </div>
                                    {message.role === "user" && (
                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
                                            <User className="w-5 h-5 text-white" />
                                        </div>
                                    )}
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex gap-3 justify-start">
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                                        <Bot className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="bg-gray-100 rounded-2xl px-4 py-3">
                                        <div className="flex gap-1">
                                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                                            <div
                                                className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                                                style={{
                                                    animationDelay: "0.1s",
                                                }}
                                            />
                                            <div
                                                className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                                                style={{
                                                    animationDelay: "0.2s",
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>
                    )}
                </div>

                {/* Error Display */}
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl mb-4">
                        {error}
                    </div>
                )}

                {/* Input Form */}
                <form onSubmit={handleSubmit} className="flex gap-3">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ketik pertanyaan Anda..."
                        disabled={isLoading}
                        className="flex-1 px-6 py-4 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="bg-primary text-white px-6 py-4 rounded-full hover:bg-yellow-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        <Send className="w-5 h-5" />
                        Kirim
                    </button>
                </form>
            </main>
        </div>
    );
};

export default TanyaAIPage;