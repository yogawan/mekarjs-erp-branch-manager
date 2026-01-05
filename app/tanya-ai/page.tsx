// @/app/tanya-ai/page.tsx
"use client";
import { askGroq, askGemini } from "@/lib/actions/ai";
import type { Message, AIProvider } from "@/types/ai";
import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles, CheckCircle, AlertTriangle, TrendingUp, TrendingDown, ArrowLeft } from "lucide-react";

// Component to format AI response with markdown-like styling
const FormattedAIResponse = ({ content }: { content: string }) => {
    const formatContent = (text: string) => {
        const lines = text.split('\n');
        const elements: React.ReactElement[] = [];
        let currentList: string[] = [];
        let listType: 'bullet' | 'number' | null = null;

        const flushList = () => {
            if (currentList.length > 0) {
                elements.push(
                    <ul key={`list-${elements.length}`} className="space-y-2 my-4 ml-4">
                        {currentList.map((item, idx) => (
                            <li key={idx} className="flex gap-2">
                                <span className="text-primary mt-1">•</span>
                                <span className="flex-1">{item}</span>
                            </li>
                        ))}
                    </ul>
                );
                currentList = [];
                listType = null;
            }
        };

        lines.forEach((line, index) => {
            // Headers (###, ##, #)
            if (line.startsWith('### ')) {
                flushList();
                const text = line.replace('### ', '').replace(/\*\*/g, '');
                elements.push(
                    <h3 key={`h3-${index}`} className="text-lg font-bold text-foreground mt-6 mb-3 flex items-center gap-2">
                        <div className="w-1 h-6 bg-primary rounded-full"></div>
                        {text}
                    </h3>
                );
            } else if (line.startsWith('## ')) {
                flushList();
                const text = line.replace('## ', '').replace(/\*\*/g, '');
                elements.push(
                    <h2 key={`h2-${index}`} className="text-xl font-bold text-foreground mt-8 mb-4 pb-2 border-b-2 border-primary/20">
                        {text}
                    </h2>
                );
            } else if (line.startsWith('# ')) {
                flushList();
                const text = line.replace('# ', '').replace(/\*\*/g, '');
                elements.push(
                    <h1 key={`h1-${index}`} className="text-2xl font-bold text-foreground mt-8 mb-4 bg-gradient-to-r from-primary/10 to-transparent p-4 rounded-xl">
                        {text}
                    </h1>
                );
            }
            // Horizontal rule (---)
            else if (line.trim() === '---') {
                flushList();
                elements.push(
                    <hr key={`hr-${index}`} className="my-6 border-t-2 border-card-border" />
                );
            }
            // Bullet points (*   or -)
            else if (line.match(/^[\*\-]\s+/)) {
                const text = line.replace(/^[\*\-]\s+/, '').replace(/\*\*/g, '');
                currentList.push(text);
                listType = 'bullet';
            }
            // Numbered lists (1., 2., etc)
            else if (line.match(/^\d+\.\s+/)) {
                const text = line.replace(/^\d+\.\s+/, '').replace(/\*\*/g, '');
                currentList.push(text);
                listType = 'number';
            }
            // Bold text (**text**)
            else if (line.includes('**')) {
                flushList();
                const parts = line.split('**');
                const formatted = parts.map((part, i) =>
                    i % 2 === 1 ? (
                        <strong key={i} className="font-bold text-foreground bg-yellow-100 dark:bg-yellow-900/30 px-1 rounded">
                            {part}
                        </strong>
                    ) : (
                        part
                    )
                );
                elements.push(
                    <p key={`p-${index}`} className="my-2 leading-relaxed text-text-secondary">
                        {formatted}
                    </p>
                );
            }
            // Highlight critical/important items
            else if (line.includes('(Kritis!)') || line.includes('Kritis!')) {
                flushList();
                const text = line.replace(/\*\*/g, '');
                elements.push(
                    <div key={`critical-${index}`} className="my-3 p-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-r-xl">
                        <div className="flex items-start gap-2">
                            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                            <p className="font-semibold text-red-900 dark:text-red-300">{text}</p>
                        </div>
                    </div>
                );
            }
            // Highlight positive items
            else if (line.includes('✓') || line.toLowerCase().includes('kekuatan')) {
                flushList();
                const text = line.replace(/\*\*/g, '');
                elements.push(
                    <div key={`positive-${index}`} className="my-3 p-4 bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 rounded-r-xl">
                        <div className="flex items-start gap-2">
                            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                            <p className="font-medium text-green-900 dark:text-green-300">{text}</p>
                        </div>
                    </div>
                );
            }
            // Empty lines
            else if (line.trim() === '') {
                flushList();
                elements.push(<div key={`space-${index}`} className="h-2" />);
            }
            // Regular paragraphs
            else {
                flushList();
                const text = line.replace(/\*\*/g, '');
                if (text.trim()) {
                    elements.push(
                        <p key={`p-${index}`} className="my-2 leading-relaxed text-text-secondary">
                            {text}
                        </p>
                    );
                }
            }
        });

        flushList();
        return elements;
    };

    return <div className="space-y-1">{formatContent(content)}</div>;
};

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
            <main className="flex-1 lg:ml-8 p-4 lg:p-8 flex flex-col h-screen">
                {/* Back Button */}
                <button
                    onClick={() => window.history.back()}
                    className="mb-4 inline-flex items-center gap-2 text-text-secondary hover:text-foreground transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                    <span className="font-medium">Kembali</span>
                </button>

                {/* Header */}
                <div className="mb-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
                                <Sparkles className="w-8 h-8 text-primary" />
                                Tanya AI MekarJS
                            </h1>
                            <p className="text-text-secondary mt-1">
                                Ajukan pertanyaan kepada AI Assistant
                            </p>
                        </div>

                        {/* AI Provider Toggle */}
                        <div className="flex gap-2 bg-card-bg p-1 rounded-full border border-card-border">
                            <button
                                onClick={() => setProvider("groq")}
                                className={`px-4 py-2 rounded-full transition-all font-medium ${provider === "groq"
                                    ? "bg-primary text-white "
                                    : "text-text-secondary hover:bg-background"
                                    }`}
                            >
                                Groq
                            </button>
                            <button
                                onClick={() => setProvider("gemini")}
                                className={`px-4 py-2 rounded-full transition-all font-medium ${provider === "gemini"
                                    ? "bg-primary text-white "
                                    : "text-text-secondary hover:bg-background"
                                    }`}
                            >
                                Gemini
                            </button>
                        </div>
                    </div>
                </div>

                {/* Messages Container */}
                <div className="flex-1 p-5 mb-5 bg-card-bg rounded-4xl overflow-y-auto">
                    {messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center max-w-4xl mx-auto px-4">
                            {/* Greeting */}
                            <div className="mb-6">
                                <p className="text-lg text-text-secondary flex items-center justify-center gap-2 mb-4">
                                    <Sparkles className="w-5 h-5 text-primary" />
                                    Halo, Selamat Datang
                                </p>
                                <h1 className="text-6xl md:text-8xl font-medium text-foreground mb-8">
                                    Sebaiknya kita mulai dari mana?
                                </h1>
                            </div>

                            {/* Suggestion Chips */}
                            <div className="flex flex-wrap gap-3 justify-center mb-8">
                                <button
                                    onClick={() => setInput("Bagaimana kondisi keuangan cabang saat ini?")}
                                    className="px-6 py-3 bg-background hover:bg-card-border/20 text-foreground rounded-full transition-colors text-sm font-medium"
                                >
                                    💰 Analisis Keuangan
                                </button>
                                <button
                                    onClick={() => setInput("Berapa total penjualan bulan ini?")}
                                    className="px-6 py-3 bg-background hover:bg-card-border/20 text-foreground rounded-full transition-colors text-sm font-medium"
                                >
                                    📊 Total Penjualan
                                </button>
                                <button
                                    onClick={() => setInput("Apa saja produk yang paling laku?")}
                                    className="px-6 py-3 bg-background hover:bg-card-border/20 text-foreground rounded-full transition-colors text-sm font-medium"
                                >
                                    🔥 Produk Terlaris
                                </button>
                                <button
                                    onClick={() => setInput("Bagaimana performa karyawan?")}
                                    className="px-6 py-3 bg-background hover:bg-card-border/20 text-foreground rounded-full transition-colors text-sm font-medium"
                                >
                                    👥 Performa Karyawan
                                </button>
                            </div>

                            {/* Additional Info */}
                            <p className="text-sm text-text-muted">
                                Pilih salah satu saran di atas atau ketik pertanyaan Anda sendiri
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {messages.map((message) => (
                                <div
                                    key={message.id}
                                    className={`flex gap-3 ${message.role === "user"
                                        ? "justify-end"
                                        : "justify-start"
                                        }`}
                                >
                                    {message.role === "ai" && (
                                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-primary to-yellow-600 flex items-center justify-center ">
                                            <Bot className="w-6 h-6 text-white" />
                                        </div>
                                    )}
                                    <div
                                        className={`rounded-2xl px-5 py-4 ${message.role === "user"
                                            ? "max-w-[70%] bg-gradient-to-r from-primary to-yellow-600 text-white "
                                            : "max-w-[85%] bg-card-bg text-foreground border border-card-border "
                                            }`}
                                    >
                                        {message.role === "user" ? (
                                            <p className="whitespace-pre-wrap font-medium">
                                                {message.content}
                                            </p>
                                        ) : (
                                            <FormattedAIResponse content={message.content} />
                                        )}
                                        {message.provider && (
                                            <div className="flex items-center gap-1 mt-3 pt-3 border-t border-card-border">
                                                <Sparkles className="w-3 h-3 opacity-50" />
                                                <p className="text-xs opacity-60 font-medium">
                                                    Powered by {message.provider === "groq" ? "Groq" : "Gemini"}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                    {message.role === "user" && (
                                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 dark:from-gray-600 dark:to-gray-800 flex items-center justify-center ">
                                            <User className="w-6 h-6 text-white" />
                                        </div>
                                    )}
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex gap-3 justify-start">
                                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-primary to-yellow-600 flex items-center justify-center ">
                                        <Bot className="w-6 h-6 text-white" />
                                    </div>
                                    <div className="bg-card-bg rounded-2xl px-5 py-4 border border-card-border ">
                                        <div className="flex gap-1.5">
                                            <div className="w-2.5 h-2.5 bg-primary rounded-full animate-bounce" />
                                            <div
                                                className="w-2.5 h-2.5 bg-primary rounded-full animate-bounce"
                                                style={{
                                                    animationDelay: "0.1s",
                                                }}
                                            />
                                            <div
                                                className="w-2.5 h-2.5 bg-primary rounded-full animate-bounce"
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
                    <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 text-red-700 dark:text-red-300 px-5 py-4 rounded-r-2xl mb-4 flex items-start gap-3 ">
                        <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
                        <div>
                            <p className="font-semibold">Terjadi Kesalahan</p>
                            <p className="text-sm mt-1">{error}</p>
                        </div>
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
                        className="flex-1 px-6 py-4 rounded-full border-2 border-card-border bg-card-bg text-foreground placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed transition "
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="bg-gradient-to-r from-primary to-yellow-600 text-white px-8 py-4 rounded-full hover: transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium "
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