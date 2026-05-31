import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Bot, User, CornerDownLeft, Sparkles } from "lucide-react";
import { VibeData } from "../types";

interface Message {
  sender: "user" | "bot";
  text: string;
  time: string;
}

interface ChatAdvisorProps {
  vibeData: VibeData;
  chatLogText?: string;
}

export default function ChatAdvisor({ vibeData, chatLogText }: ChatAdvisorProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "bot",
      text: `Halo! Saya VibeCheck AI Advisor. Berdasarkan analisis grup chat "${vibeData.group_name || 'kamu'}", saya siap memberi ide balasan chat taktis, tips mendinginkan ketegangan, atau trik mencairkan keheningan. Mau tanya apa?`,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }
  ]);
  const [inputVal, setInputVal] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Quick Preset Queries based on vibe label
  const getPresetQueries = (vibeLabel: string) => {
    const l = vibeLabel.toLowerCase();
    if (l.includes("toxic") || vibeData.tension_level > 60) {
      return [
        "Tips bales chat pasif-agresif biar gak makin panas?",
        "Gimana cara negur konflik kerjaan dengan sopan?",
        "Kasih template chat damai buat penengah grup."
      ];
    } else if (l.includes("dead") || vibeData.vibe_score < 30) {
      return [
        "Spill topik gosip seru buat bangunin grup mati!",
        "Kirim teka-teki gokil penarik perhatian clickbait.",
        "Gimana cara ngajak nongkrong biar gak berujung wacana?"
      ];
    } else if (l.includes("overthink")) {
      return [
        "Tips biar gak tegang ngetik chat kak 🙏",
        "Gimana cara ngubah suasana canggung jadi santai?",
        "Kirim candaan receh pereda ketakutan typing..."
      ];
    } else {
      return [
        "Bikin game tebak-tebakan seru buat meramaikan suasana.",
        "Gimana cara dapet tanggapan rame atas ide nongkrong?",
        "Kasih ide apresiasi manis buat anggota grup tersayang."
      ];
    }
  };

  const presets = getPresetQueries(vibeData.vibe_label);

  useEffect(() => {
    // Scroll chats into view
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = {
      sender: "user",
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputVal("");
    setLoading(true);

    try {
      const response = await fetch("/api/advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          groupContext: {
            vibe_label: vibeData.vibe_label,
            vibe_score: vibeData.vibe_score,
            vibe_summary: vibeData.vibe_summary,
            tension_level: vibeData.tension_level,
          },
          chatLog: chatLogText || "",
          userQuery: textToSend
        })
      });

      if (!response.ok) {
        throw new Error("Gagal menggapai AI Advisor.");
      }

      const resData = await response.json();
      
      const botMsg: Message = {
        sender: "bot",
        text: resData.advice || "Maaf, saya sedang melamun sebentar. Bisa kamu ulangi?",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      
      setMessages(prev => [...prev, botMsg]);
    } catch (error: any) {
      console.error(error);
      const botError: Message = {
        sender: "bot",
        text: `Error: ${error.message || "Koneksi terputus. Pastikan server dev terhubung dan GEMINI_API_KEY sudah diset dengan benar."}`,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      setMessages(prev => [...prev, botError]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="chat-advisor-component" className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 flex flex-col h-[520px]">
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-linear-to-br from-teal-400 to-cyan-500 flex items-center justify-center text-slate-900 shadow-inner">
            <Bot className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="font-display font-extrabold text-sm tracking-wide text-white flex items-center gap-1.5">
              AI Chat Advisor
              <span className="text-[9px] uppercase font-mono font-extrabold tracking-widest bg-teal-500/10 text-teal-300 border border-teal-500/30 px-1.5 py-0.5 rounded">
                LIVE
              </span>
            </h3>
            <p className="text-[10px] text-slate-400">
              "Group therapist" taktis & siaga mendampingimu
            </p>
          </div>
        </div>
        <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
      </div>

      {/* Messages Window */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-2.5 ${m.sender === "user" ? "flex-row-reverse" : "flex-row"}`}
          >
            <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
              m.sender === "user" ? "bg-cyan-600" : "bg-slate-800 border border-slate-700 text-teal-400"
            }`}>
              {m.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div className={`flex flex-col max-w-[80%] ${m.sender === "user" ? "items-end" : "items-start"}`}>
              <div className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                m.sender === "user"
                  ? "bg-cyan-500 text-slate-950 font-medium rounded-tr-none"
                  : "bg-slate-800/80 text-slate-100 border border-slate-700/55 rounded-tl-none"
              }`}>
                {m.text}
              </div>
              <span className="text-[9px] text-slate-500 font-mono mt-1 px-1">{m.time}</span>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 text-teal-400 flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-slate-800/80 border border-slate-700/55 p-3.5 rounded-2xl rounded-tl-none max-w-[80%] flex items-center gap-1">
              <span className="text-xs text-slate-400 font-medium italic">Gemini sedang meracik resep terbaik...</span>
              <div className="flex gap-1 items-center ml-1">
                <span className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Preset Queries Recommendations */}
      <div className="shrink-0 pb-3 flex flex-wrap gap-1.5 border-t border-slate-800/60 pt-3">
        {presets.map((preset, idx) => (
          <button
            key={idx}
            disabled={loading}
            onClick={() => handleSendMessage(preset)}
            className="text-[10px] sm:text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-750 active:bg-slate-855 px-3 py-1.5 border border-slate-700/50 rounded-full transition-all duration-200 cursor-pointer text-left line-clamp-1 max-w-full disabled:opacity-50 disabled:pointer-events-none"
          >
            💡 {preset}
          </button>
        ))}
      </div>

      {/* Input row */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputVal);
        }}
        className="shrink-0 flex items-center gap-2 bg-slate-800 rounded-2xl p-1.5 border border-slate-700"
      >
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          disabled={loading}
          placeholder="Tanya tips konkret penanganan grup..."
          className="flex-1 bg-transparent px-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-hidden disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={loading || !inputVal.trim()}
          className="w-8 h-8 rounded-xl bg-teal-400 hover:bg-teal-500 active:bg-teal-600 text-slate-900 flex items-center justify-center transition-all duration-200 shrink-0 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
        >
          <Send className="w-4 h-4 stroke-[2.2]" />
        </button>
      </form>
    </div>
  );
}
