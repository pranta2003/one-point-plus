"use client";

import React, { useState, useEffect, useRef } from "react";
import { ArrowLeft, ChevronDown, ChevronRight, MessageCircle, Send, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api, type ChatMessage } from "@/lib/api";
import { useStore } from "@/context/StoreProvider";

export function BrandChatbot() {
  const { locale, mounted } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [viewState, setViewState] = useState<"welcome" | "chat">("welcome");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const welcomeGreeting =
    locale === "bn"
      ? "One Point Plus-এ স্বাগতম! সাইজ, ফ্যাব্রিক বা ডেলিভারি সম্পর্কে যেকোনো প্রশ্ন করুন।"
      : "Hello! Welcome to One Point Plus. Ask us anything about sizes, fabrics, or delivery.";

  useEffect(() => {
    if (isOpen && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, viewState]);

  if (!mounted) return null;

  const hasConversation = messages.length > 0;
  const lastMessage = messages[messages.length - 1];

  const handleOpenChat = () => {
    if (messages.length === 0) {
      setMessages([
        {
          id: "msg-welcome",
          role: "assistant",
          content: welcomeGreeting,
          created_at: new Date().toISOString(),
        },
      ]);
    }
    setViewState("chat");
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: "user",
      content: text,
      created_at: new Date().toISOString(),
    };

    const nextMessages =
      messages.length === 0
        ? [
            {
              id: "msg-welcome",
              role: "assistant" as const,
              content: welcomeGreeting,
              created_at: new Date().toISOString(),
            },
            userMsg,
          ]
        : [...messages, userMsg];

    setMessages(nextMessages);
    setInput("");
    setViewState("chat");
    setLoading(true);

    try {
      const history = nextMessages.map((m) => ({ role: m.role, content: m.content }));
      const res = await api.sendChat(text, history);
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
        content:
          locale === "bn"
            ? "দুঃখিত, এই মুহূর্তে সংযোগে সমস্যা হচ্ছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।"
            : "Sorry, we could not connect right now. Please try again in a moment.",
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-14 right-0 w-[calc(100vw-2rem)] sm:w-[370px] h-[500px] z-[60] shadow-2xl rounded-3xl overflow-hidden"
          >
            {viewState === "welcome" ? (
              /* Obsidian & Crimson Welcome Card */
              <div className="h-full w-full bg-[#141414] p-3 flex flex-col">
                <div className="h-full w-full border border-[#B5161D]/55 rounded-2xl p-5 flex flex-col justify-between bg-gradient-to-b from-[#1A1A1A] to-[#141414]">
                  {/* Top Row: 1P+ Emblem + Close */}
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-12 rounded-xl bg-[#242424] border border-[#B5161D]/40 p-1.5 flex items-center justify-center shadow-sm">
                      <img
                        src="/images/brand/opp-mark-light.png"
                        alt="1P+"
                        width={40}
                        height={32}
                        className="h-full w-auto object-contain"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      aria-label={locale === "bn" ? "চ্যাট বন্ধ করুন" : "Close chat"}
                      className="h-8 w-8 rounded-full bg-[#F5F1EA]/10 hover:bg-[#B5161D]/25 text-[#F5F1EA] flex items-center justify-center transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Center-left Greeting */}
                  <div className="my-auto py-4 space-y-2">
                    <p className="text-[12px] font-semibold uppercase tracking-widest text-[#B5161D]">
                      {locale === "bn" ? "গ্রাহক সহায়তা" : "Concierge Desk"}
                    </p>
                    <h3 className="text-[28px] leading-[1.15] font-bold text-[#F5F1EA] tracking-tight">
                      {locale === "bn"
                        ? "One Point Plus-এ স্বাগতম"
                        : "Welcome to One Point Plus"}
                    </h3>
                    <div className="h-[2px] w-12 bg-[#B5161D] pt-0" />
                  </div>

                  {/* Bottom Cards: Optional Recent Conversation + Start Conversation */}
                  <div className="space-y-2.5">
                    {hasConversation && lastMessage && (
                      <button
                        type="button"
                        onClick={() => setViewState("chat")}
                        className="w-full text-left bg-[#242424] hover:bg-[#2E2E2E] border border-[#F5F1EA]/10 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 transition-colors shadow-sm"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#F5F1EA]/65">
                            {locale === "bn" ? "সাম্প্রতিক কথোপকথন" : "Recent conversation"}
                          </p>
                          <p className="text-[13px] font-medium text-[#F5F1EA] truncate mt-0.5">
                            {lastMessage.content}
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-[#B5161D] shrink-0" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleOpenChat}
                      className="w-full text-left bg-[#E8EBE6] hover:bg-[#DCE0DA] text-[#141414] rounded-2xl p-4 flex items-center gap-3.5 transition-colors shadow-md"
                    >
                      <div className="h-10 w-10 rounded-xl bg-[#141414] flex items-center justify-center shrink-0">
                        <MessageCircle className="h-5 w-5 text-[#F5F1EA]" strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-bold text-[#141414]">
                          {locale === "bn" ? "কথোপকথন শুরু করুন" : "Start Conversation"}
                        </p>
                        <p className="text-[12px] text-[#424940] truncate mt-0.5">
                          {locale === "bn"
                            ? "সাইজ, ফ্যাব্রিক বা ডেলিভারি নিয়ে জানুন"
                            : "Ask about sizes, fabrics, or delivery"}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-[#B5161D] shrink-0" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Active Chat View */
              <div className="h-full w-full bg-[#DCE0DA] border border-[#B5BDB1] flex flex-col">
                {/* Header */}
                <div className="bg-[#141414] text-[#F5F1EA] border-b border-[#B5161D]/50 px-4 py-3.5 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setViewState("welcome")}
                      aria-label={locale === "bn" ? "পিছনে যান" : "Back"}
                      className="h-8 w-8 rounded-full hover:bg-[#F5F1EA]/10 text-[#F5F1EA] flex items-center justify-center transition-colors"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <div>
                      <h3 className="text-[14px] font-bold text-[#F5F1EA] leading-tight">
                        One Point Plus
                      </h3>
                      <p className="text-[11px] text-[#D42029] font-medium">
                        {locale === "bn" ? "স্টাইল ও অর্ডার ডেস্ক" : "Style & Order Desk"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    aria-label={locale === "bn" ? "চ্যাট বন্ধ করুন" : "Close chat"}
                    className="h-8 w-8 rounded-full hover:bg-[#F5F1EA]/10 text-[#F5F1EA] flex items-center justify-center transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Message Canvas */}
                <div
                  ref={chatScrollRef}
                  data-lenis-prevent
                  className="flex-1 bg-[#DCE0DA] p-4 overflow-y-auto space-y-3"
                >
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-[13.5px] leading-relaxed ${
                          msg.role === "user"
                            ? "bg-[#B5161D] text-[#F5F1EA] rounded-br-sm font-medium"
                            : "bg-[#E8EBE6] text-[#141414] border border-[#B5BDB1] rounded-bl-sm shadow-2xs"
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  ))}

                  {loading && (
                    <div className="flex justify-start">
                      <div className="bg-[#E8EBE6] border border-[#B5BDB1] px-3.5 py-2.5 rounded-2xl rounded-bl-sm text-[12px] text-[#424940] flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#141414]/50 animate-bounce" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#141414]/50 animate-bounce [animation-delay:0.15s]" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#141414]/50 animate-bounce [animation-delay:0.3s]" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Minimal Input Pill */}
                <form
                  onSubmit={handleSendMessage}
                  className="p-3 bg-[#CCD2C9] border-t border-[#B5BDB1] flex items-center gap-2 shrink-0"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={
                      locale === "bn" ? "আপনার প্রশ্ন লিখুন..." : "Write a message..."
                    }
                    className="flex-1 h-10 px-4 bg-[#E8EBE6] border border-[#B5BDB1] rounded-full text-[13.5px] text-[#141414] placeholder:text-[#424940] focus:outline-none focus:border-[#141414]"
                  />
                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    aria-label={locale === "bn" ? "পাঠান" : "Send"}
                    className="h-10 w-10 shrink-0 rounded-full bg-[#141414] text-[#F5F1EA] border border-[#B5161D]/60 flex items-center justify-center hover:bg-[#B5161D] transition-colors disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Crisp Obsidian + Crimson-Ringed Toggle Button */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={
          isOpen
            ? locale === "bn"
              ? "চ্যাট বন্ধ করুন"
              : "Close chat"
            : locale === "bn"
              ? "কথোপকথন খুলুন"
              : "Open chat"
        }
        className="h-12 w-12 rounded-full bg-[#141414] text-[#F5F1EA] shadow-lg border-2 border-[#B5161D] flex items-center justify-center hover:bg-[#B5161D] transition-colors"
      >
        {isOpen ? (
          <ChevronDown className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
        ) : (
          <MessageCircle className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
        )}
      </motion.button>
    </div>
  );
}
