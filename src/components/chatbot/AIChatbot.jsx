import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    FiMessageCircle,
    FiX,
    FiSend,
    FiMinus,
    FiRefreshCw
} from "react-icons/fi";

const welcomeMessage = {
    role: "assistant",
    content:
        "Hi there! 👋 Welcome to Swarada's portfolio.\n\nI'm her AI portfolio assistant. I can help you explore her professional experience, technical skills, projects and educational background.\n\nWhat would you like to know?"
};

const suggestedQuestions = [
    "Tell me about Swarada's professional experience.",
    "What technologies does she work with?",
    "Can you explain her major projects?",
    "What is her educational background?"
];

const AIChatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [messages, setMessages] = useState([welcomeMessage]);
    const [failedMessage, setFailedMessage] = useState(null);

    const messagesEndRef = useRef(null);

    // Automatically scroll to the latest message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "end"
        });
    }, [messages, isTyping]);

    // Send a message to the backend
   const sendMessage = async (message) => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || isTyping) return;

    const userMessage = {
        role: "user",
        content: trimmedMessage
    };

    const conversationHistory = [
        ...messages.slice(1),
        userMessage
    ].slice(-10);

    setMessages((previousMessages) => [
        ...previousMessages,
        userMessage
    ]);

    setInput("");
    setIsTyping(true);
    setFailedMessage(null);

    try {
        const response = await fetch(
            `${import.meta.env.VITE_API_BASE_URL}/api/chat`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    messages: conversationHistory
                })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "Unable to process your request."
            );
        }

        setMessages((previousMessages) => [
            ...previousMessages,
            {
                role: "assistant",
                content: data.reply
            }
        ]);

    } catch (error) {
        console.error("Chatbot Error:", error);

        setFailedMessage(trimmedMessage);

        setMessages((previousMessages) => [
            ...previousMessages,
            {
                role: "assistant",
                content:
                    "I'm sorry, I couldn't process your request right now. Please check your connection and try again."
            }
        ]);

    } finally {
        setIsTyping(false);
    }
};

const handleRetry = () => {
    if (!failedMessage || isTyping) return;

    const messageToRetry = failedMessage;

    setMessages((previousMessages) =>
        previousMessages.slice(0, -2)
    );

    setFailedMessage(null);

    sendMessage(messageToRetry);
};

    // Handle manually typed messages
    const handleSendMessage = (event) => {
        event.preventDefault();
        sendMessage(input);
    };

    // Handle suggested questions
    const handleSuggestedQuestion = (question) => {
        sendMessage(question);
    };

    // Clear the conversation
    const handleClearChat = () => {
        if (isTyping) return;

        setMessages([welcomeMessage]);
        setInput("");
        setFailedMessage(null);
    };

    return (
        <>
            {/* Floating Chat Button */}
            <motion.button
                type="button"
                onClick={() => setIsOpen((previous) => !previous)}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                className="fixed bottom-20 right-6 z-[100] flex h-14 w-14 items-center justify-center rounded-full bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-400/30 transition-colors hover:bg-cyan-300"
                aria-label={
                    isOpen
                        ? "Close AI assistant"
                        : "Open AI assistant"
                }
                aria-expanded={isOpen}
            >
                {isOpen ? (
                    <FiX size={25} />
                ) : (
                    <FiMessageCircle size={25} />
                )}
            </motion.button>

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{
                            opacity: 0,
                            y: 25,
                            scale: 0.95
                        }}
                        animate={{
                            opacity: 1,
                            y: 0,
                            scale: 1
                        }}
                        exit={{
                            opacity: 0,
                            y: 25,
                            scale: 0.95
                        }}
                        transition={{ duration: 0.2 }}
                       className="fixed bottom-20 right-3 z-[100] flex h-[min(560px,calc(100dvh-100px))] w-[calc(100vw-24px)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-cyan-400/20 bg-slate-950 shadow-2xl shadow-black/40 sm:bottom-24 sm:right-6 sm:h-[520px] sm:max-h-[calc(100dvh-120px)] sm:w-[calc(100vw-32px)]"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-white/10 bg-slate-900 px-4 py-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-400/15 text-cyan-400">
                                    <FiMessageCircle size={20} />
                                </div>

                                <div>
                                    <h3 className="text-sm font-semibold text-white">
                                        Portfolio Assistant
                                    </h3>

                                    <p className="text-xs text-emerald-400">
                                        <span className="mr-1">●</span>
                                        Online
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={handleClearChat}
                                    disabled={isTyping}
                                    className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
                                    aria-label="Clear conversation"
                                    title="Clear conversation"
                                >
                                    <FiRefreshCw size={17} />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                                    aria-label="Minimize chatbot"
                                    title="Minimize chatbot"
                                >
                                    <FiMinus size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div
    className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-3 sm:p-4"
    aria-live="polite"
    aria-label="Chat conversation"
>
                            {messages.map((message, index) => (
                                <div
                                    key={index}
                                    className={`flex ${
                                        message.role === "user"
                                            ? "justify-end"
                                            : "justify-start"
                                    }`}
                                >
                                    <div
                                        className={`max-w-[85%] break-words rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                                            message.role === "user"
                                                ? "rounded-br-sm bg-cyan-400 text-slate-950"
                                                : "rounded-bl-sm bg-slate-800 text-slate-200"
                                        }`}
                                    >
                                        <ReactMarkdown
    remarkPlugins={[remarkGfm]}
    components={{
        p: ({ children }) => (
            <p className="mb-2 last:mb-0">
                {children}
            </p>
        ),

        strong: ({ children }) => (
            <strong className="font-semibold text-white">
                {children}
            </strong>
        ),

        ul: ({ children }) => (
            <ul className="my-2 ml-4 list-disc space-y-1">
                {children}
            </ul>
        ),

        ol: ({ children }) => (
            <ol className="my-2 ml-4 list-decimal space-y-1">
                {children}
            </ol>
        ),

        li: ({ children }) => (
            <li className="pl-1">
                {children}
            </li>
        ),

        a: ({ href, children }) => (
            <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 underline underline-offset-2 hover:text-cyan-200"
            >
                {children}
            </a>
        ),

        code: ({ children }) => (
            <code className="rounded bg-black/20 px-1.5 py-0.5 text-cyan-200">
                {children}
            </code>
        )
    }}
>
    {message.content}
</ReactMarkdown>
                                    </div>
                                </div>
                            ))}

                            {/* Suggested Questions */}
                            {messages.length === 1 && !isTyping && (
                                <div className="space-y-2 pt-2">
                                    <p className="text-xs font-medium text-slate-400">
    Explore Swarada's profile
</p>

                                    {suggestedQuestions.map(
                                        (question, index) => (
                                            <button
                                                key={index}
                                                type="button"
                                                onClick={() =>
                                                    handleSuggestedQuestion(question)
                                                }
                                                disabled={isTyping}
                                                className="block w-full rounded-xl border border-cyan-400/20 bg-slate-900 px-3 py-2 text-left text-xs text-slate-300 transition hover:border-cyan-400 hover:bg-cyan-400/10 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {question}
                                            </button>
                                        )
                                    )}
                                </div>
                            )}

                            {/* Typing Indicator */}
                            {isTyping && (
    <div className="flex justify-start">
        <div className="flex items-center gap-3 rounded-2xl rounded-bl-sm bg-slate-800 px-4 py-3">
            <div className="flex items-center gap-1.5">
                {[0, 1, 2].map((dot) => (
                    <motion.span
                        key={dot}
                        className="h-2 w-2 rounded-full bg-cyan-400"
                        animate={{
                            opacity: [0.3, 1, 0.3],
                            y: [0, -4, 0]
                        }}
                        transition={{
                            duration: 0.8,
                            repeat: Infinity,
                            delay: dot * 0.15
                        }}
                    />
                ))}
            </div>

            <span className="text-xs text-slate-400">
                Thinking...
            </span>
        </div>
    </div>
)}

{failedMessage && !isTyping && (
    <div className="flex justify-start">
        <button
            type="button"
            onClick={handleRetry}
            className="rounded-lg border border-red-400/20 bg-red-400/10 px-3 py-2 text-xs text-red-300 transition hover:bg-red-400/20"
        >
            Try again
        </button>
    </div>
)}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <form
                            onSubmit={handleSendMessage}
                            className="flex items-center gap-2 border-t border-white/10 bg-slate-900 p-3"
                        >
                            <input
                                type="text"
                                value={input}
                                onChange={(event) =>
                                    setInput(event.target.value)
                                }
                                placeholder="Ask me anything..."
                                aria-label="Type your message"
                                disabled={isTyping}
                                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-800 px-3 py-3 text-base text-white outline-none placeholder:text-slate-500 focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4 sm:text-sm"
                                enterKeyHint="send"
                            />

                            <button
                                type="submit"
                                disabled={!input.trim() || isTyping}
                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cyan-400 text-slate-950 transition hover:bg-cyan-300 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                                aria-label="Send message"
                            >
                                <FiSend size={18} />
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default AIChatbot;
