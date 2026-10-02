"use client";

import { useState, useRef, useEffect } from "react";
import { Search, Bot, Paperclip, Send, Loader2, ChevronDown, Sparkles, ArrowUpRight } from "lucide-react";
import { useCampusStore } from "@/context/CampusContext";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function ChatPage() {
  const { role, schoolId } = useCampusStore();
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: `Hello! I am ORAI, your intelligent academic assistant. Select a subject and drop your query below.` }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [provider, setProvider] = useState<"groq" | "gemini">("gemini");
  
  const [subject, setSubject] = useState("");
  const [dbSubjects, setDbSubjects] = useState<any[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    const fetchDbData = async () => {
      if (!schoolId) return;
      const { createSupabaseBrowserClient } = await import('@/lib/supabase/client');
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;

      const { data } = await supabase.from('subjects').select('id, name, code').eq('school_id', schoolId).limit(20);
      if (data) setDbSubjects(data);
    };
    fetchDbData();
  }, [schoolId]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);

    setIsLoading(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, { role: "user", content: userMessage }], provider }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setMessages(prev => [...prev, { role: "assistant", content: data.reply }]);
    } catch (err: any) {
      setMessages(prev => [...prev, { role: "assistant", content: `Error: ${err.message}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-6rem)] w-full max-w-6xl flex-col gap-6 p-4 md:flex-row lg:p-8 animate-in fade-in duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]">
      
      {/* Right Chat Pane - Ultra Premium */}
      <div className="flex flex-1 flex-col rounded-[2.5rem] bg-gray-50 p-2 dark:bg-white/[0.02]">
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[calc(2.5rem-0.5rem)] border border-gray-200 bg-white shadow-sm dark:border-white/10 dark:bg-orbitus-dark">
          
          {/* Header */}
          <div className="absolute top-0 z-10 flex w-full items-center justify-between border-b border-gray-200/50 bg-white/80 p-4 backdrop-blur-xl dark:border-white/10/50 dark:bg-orbitus-dark/80 sm:px-6 sm:py-5">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                <Bot className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">
                  ORAI Intelligence
                </h2>
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    System Online
                  </span>
                </div>
              </div>
            </div>
            
            <select 
              value={provider} 
              onChange={(e) => setProvider(e.target.value as "groq" | "gemini")}
              className="hidden md:block appearance-none rounded-full border border-gray-200 bg-gray-50 px-4 py-2 text-xs font-bold text-gray-700 outline-none focus:border-emerald-500 dark:border-white/10 dark:bg-orbitus-dark dark:text-gray-300"
            >
              <option value="gemini">Core: Gemini 1.5</option>
              <option value="groq">Core: Llama 3</option>
            </select>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 pb-32 pt-28 sm:px-8 space-y-8">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex w-full ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div 
                  className={`relative max-w-[85%] sm:max-w-[75%] rounded-[2rem] p-6 text-[15px] leading-relaxed shadow-sm transition-all animate-in fade-in slide-in-from-bottom-4 duration-500 ${
                    msg.role === "user" 
                      ? "rounded-br-sm bg-gray-900 text-white dark:bg-white dark:text-gray-900" 
                      : "rounded-bl-sm bg-gray-50 text-gray-800 border border-gray-200/50 dark:bg-white/[0.02] dark:border-white/10/50 dark:text-gray-200"
                  }`}
                >
                  {msg.role === "user" ? (
                    msg.content
                  ) : (
                    <div className="prose prose-sm md:prose-base prose-emerald dark:prose-invert max-w-none prose-p:leading-loose prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-pre:rounded-2xl prose-a:text-emerald-600 prose-headings:tracking-tight">
                      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="max-w-[75%] rounded-[2rem] rounded-bl-sm bg-gray-50 p-6 shadow-sm border border-gray-200/50 dark:bg-white/[0.02] dark:border-white/10/50">
                  <div className="flex gap-1.5 items-center h-4">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="absolute bottom-0 z-10 w-full bg-gradient-to-t from-white via-white to-transparent p-4 dark:from-neutral-950 dark:via-neutral-950 sm:p-6 pb-6">
            <form onSubmit={handleSend} className="mx-auto max-w-4xl">
              <div className="group relative flex items-center gap-2 rounded-full border border-gray-200 bg-white p-2 pl-4 shadow-xl shadow-neutral-200/20 transition-all focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/10 dark:border-white/10 dark:bg-orbitus-dark dark:shadow-none">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Drop query here..." 
                  disabled={isLoading}
                  className="h-12 flex-1 bg-transparent px-2 text-base outline-none disabled:opacity-50 dark:text-white"
                />
                <button 
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gray-900 text-white transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 dark:bg-white dark:text-gray-900"
                >
                  {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowUpRight className="h-5 w-5" />}
                </button>
              </div>
            </form>
          </div>

        </div>
      </div>

    </div>
  );
}



