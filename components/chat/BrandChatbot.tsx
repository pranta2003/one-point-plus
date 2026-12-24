"use client";

import React, { useState, useEffect, useRef } from "react";
import { Bot, X, Send, Sparkles, MessageCircle, ChevronRight, CornerDownRight, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api, type ChatMessage } from "@/lib/api";
import { useStore } from "@/context/StoreProvider";

const QUICK_CHIPS = [
  "পোলো টি-শার্টের দাম?",
  "ডেলিভারি চার্জ কত?",
  "শীতের কালেকশন দেখাও",
  "ক্যাশ অন ডেলিভারি পাওয়া যাবে?",
];

export function BrandChatbot() {
  const { locale, mounted } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [viewState, setViewState] = useState<"welcome" | "chat">("welcome");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-welcome",
      role: "assistant",
      content:
        locale === "bn"
          ? "নমস্কার! One Point Plus এ আপনাকে স্বাগতম। আমাদের পোশাক বা ডেলিভারি সম্পর্কে যেকোনো প্রশ্ন করতে পারেন।"
          : "Hello! Welcome to One Point Plus. How can we help you with our clothing collection today?",
      created_at: "2026-01-01T00:00:00.000Z",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  if (!mounted) return null;

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: "user",
      content: text.trim(),
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput("");
    setViewState("chat");
    setLoading(true);

    try {
      const history = messages.map((m) => ({ role: m.role, content: m.content }));
      const res = await api.sendChat(text.trim(), history);
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: "assistant",
        content: res.reply,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      const errorMsg: ChatMessage = {
        id: `bot-err-${Date.now()}`,
        role: "assistant",
        content: locale === "bn" ? "দুঃখিত, সংযোগে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।" : "Sorry, connection error. Please try again.",
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-5 sm:right-6 z-[60]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-16 right-0 w-[92vw] sm:w-[380px] h-[520px] bg-[var(--color-surface)] border border-[#2a3a35] rounded-[var(--radius-lg)] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header: Deep Forest #16221F */}
            <div className="bg-[var(--color-pine)] text-[var(--color-header-text)] p-4 flex items-center justify-between border-b border-[#2a3a35]">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-full bg-[var(--color-accent)] text-[var(--color-primary-contrast)] flex items-center justify-center font-bold shadow-sm">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-white flex items-center gap-1.5">
                    <span>One Point Plus AI</span>
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  </h3>
                  <p className="text-[11px] text-[var(--color-accent)]">Active RAG Assistant</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {viewState === "chat" && (
                  <button
                    type="button"
                    onClick={() => setViewState("welcome")}
                    aria-label="Welcome screen"
                    title="Home"
                    className="h-8 w-8 rounded-full hover:bg-white/10 text-white flex items-center justify-center transition-colors"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
                <button
                    type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close Chatbot"
                  className="h-8 w-8 rounded-full hover:bg-white/10 text-white flex items-center justify-center transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            {viewState === "welcome" ? (
              <div className="flex-1 bg-[var(--color-ivory)] p-5 flex flex-col justify-between overflow-y-auto space-y-4">
                <div className="space-y-3">
                  <div className="bg-[var(--color-surface)] border border-[var(--color-border)] p-4 rounded-[var(--radius-md)] shadow-sm space-y-2">
                    <h4 className="text-[15px] font-bold text-[var(--color-text)] flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-[var(--color-accent)]" />
                      <span>কিভাবে সাহায্য করতে পারি?</span>
                    </h4>
                    <p className="text-[13px] text-[var(--color-text-muted)]">
                      আমাদের পোলো টি-শার্ট, হুডি, সাইজ গাইড বা ডেলিভারি চার্জ সম্পর্কে তৎক্ষণাৎ জানতে নিচের চিপগুলোতে ক্লিক করুন।
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[12px] font-bold text-[var(--color-text-muted)] uppercase tracking-wider">দ্রুত প্রশ্ন (Quick Queries)</p>
                    <div className="flex flex-wrap gap-2">
                      {QUICK_CHIPS.map((chip, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSendMessage(chip)}
                          className="text-left text-[13px] font-medium bg-[var(--color-surface)] text-[var(--color-text)] border border-[var(--color-border)] px-3.5 py-2 rounded-full hover:bg-[var(--color-pine)] hover:text-[var(--color-primary-contrast)] transition-colors shadow-xs"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setViewState("chat")}
                  className="w-full h-11 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] font-semibold rounded-[var(--radius-sm)] text-[14px] flex items-center justify-center gap-2 hover:bg-[var(--color-accent)] transition-colors shadow-sm"
                >
                  <span>সরাসরি চ্যাট শুরু করুন</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div ref={chatScrollRef} className="flex-1 bg-[var(--color-ivory)] p-4 overflow-y-auto space-y-3.5">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] p-3.5 rounded-[var(--radius-md)] text-[14px] leading-relaxed shadow-xs ${
                        msg.role === "user"
                          ? "bg-[var(--color-accent)] text-[var(--color-primary-contrast)] rounded-br-none font-medium"
                          : "bg-[var(--color-surface)] text-[var(--color-text)] border border-[var(--color-border)] rounded-bl-none"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] p-3 rounded-[var(--radius-md)] text-[13px] text-[var(--color-text-muted)] flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-[var(--color-accent)] animate-bounce" />
                      <span className="h-2 w-2 rounded-full bg-[var(--color-accent)] animate-bounce [animation-delay:0.2s]" />
                      <span className="h-2 w-2 rounded-full bg-[var(--color-accent)] animate-bounce [animation-delay:0.4s]" />
                      <span className="ml-1">উত্তর তৈরি হচ্ছে...</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Input Footer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="p-3 bg-[var(--color-surface)] border-t border-[var(--color-border)] flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={locale === "bn" ? "এখানে আপনার প্রশ্ন লিখুন..." : "Type your message..."}
                className="flex-1 h-10 px-3.5 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px] text-[var(--color-text)] focus:outline-none focus:border-[var(--color-pine)]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send"
                className="h-10 w-10 shrink-0 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] rounded-[var(--radius-sm)] flex items-center justify-center hover:bg-[var(--color-accent)] transition-colors disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="One Point Plus AI Chatbot"
        className="relative h-14 w-14 rounded-full bg-[var(--color-pine)] text-[var(--color-primary-contrast)] shadow-xl border-2 border-[var(--color-accent)] flex items-center justify-center hover:bg-[var(--color-accent)] transition-colors group"
      >
        <Bot className="h-6 w-6 group-hover:scale-110 transition-transform" />
        <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-[var(--color-accent)] border-2 border-[var(--color-surface)] animate-ping" />
        <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-[var(--color-accent)] border-2 border-[var(--color-surface)]" />
      </motion.button>
    </div>
  );
}
