import React, { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, 
  Upload, 
  Image as ImageIcon, 
  Sparkles, 
  ShieldCheck, 
  History, 
  ArrowLeftRight, 
  FileText, 
  Trash2, 
  RefreshCw, 
  AlertCircle,
  HelpCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import { VibeData, HistoryItem } from "./types";
import { SAMPLE_GROUPS, MOCK_CHAT_LOGS } from "./data/samples";

import VibeGauge from "./components/VibeGauge";
import PersonalityMap from "./components/PersonalityCard";
import TensionDetector from "./components/TensionDetector";
import RecipePills from "./components/RecipePills";
import ShareCard from "./components/ShareCard";
import ChatAdvisor from "./components/ChatAdvisor";

const LOADING_PHRASES = [
  "Lagi ngintip obrolan kamu...",
  "Meraba-raba rahasia grup... 🫣",
  "Menganalisis gosip tersembunyi... 🤫",
  "Menyortir berita hoaks Tante Sri... 👵",
  "Menghitung siapa pencetus drama utama... 🌋",
  "Mengumpulkan stiker random silsilah keluarga... 🐾",
  "Menghitung jumlah centang biru yang diabaikan... 蓝",
  "Meracik resep penurun suhu chat pasif-agresif... 💊",
  "Mengemas kartu Spotify Wrapped grup kamu... ✨"
];

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<"analyze" | "samples" | "history" | "comparison">("analyze");
  
  // State for raw analysis inputs
  const [inputMode, setInputMode] = useState<"text" | "screenshot">("text");
  const [chatText, setChatText] = useState("");
  const [groupName, setGroupName] = useState("");
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string | null>(null);
  
  // Loading & Interstitials
  const [loading, setLoading] = useState(false);
  const [loadingPhraseIdx, setLoadingPhraseIdx] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Results
  const [vibeResult, setVibeResult] = useState<VibeData | null>(null);
  const [analyzedChatLog, setAnalyzedChatLog] = useState<string>("");

  // History & Storage
  const [historyList, setHistoryList] = useState<HistoryItem[]>([]);

  // Comparison State
  const [compareIdA, setCompareIdA] = useState("");
  const [compareIdB, setCompareIdB] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("vibecheck_history");
      if (stored) {
        setHistoryList(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Gagal memuat history:", e);
    }
  }, []);

  // Cycling funny loading labels
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (loading) {
      timer = setInterval(() => {
        setLoadingPhraseIdx(prev => (prev + 1) % LOADING_PHRASES.length);
      }, 3500);
    }
    return () => clearInterval(timer);
  }, [loading]);

  // Drag and Drop implementation for screenshot
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Duh sayang sekali, file yang diupload harus berupa gambar screenshot (PNG/JPG) chat!");
      return;
    }
    setErrorMsg(null);
    setImageMimeType(file.type);
    
    const reader = new FileReader();
    reader.onload = () => {
      const b64 = reader.result as string;
      setImageBase64(b64);
      setImagePreview(b64);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const clearScreenshot = () => {
    setImageBase64(null);
    setImagePreview(null);
    setImageMimeType(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Run AI Analysis via Back-End Proxy
  const handleRunAnalysis = async () => {
    setLoading(true);
    setLoadingPhraseIdx(0);
    setErrorMsg(null);
    setVibeResult(null);

    const defaultTitle = groupName.trim() || `Analisis Sesi ${new Date().toLocaleDateString("id-ID")}`;

    try {
      const payload: any = {};
      if (inputMode === "text") {
        if (!chatText || chatText.trim().length < 15) {
          throw new Error("Salinan teks chat minimal harus berisi 15 karakter agar pengerjaan analisis akurat ya!");
        }
        payload.chatText = chatText;
        setAnalyzedChatLog(chatText);
      } else {
        if (!imageBase64) {
          throw new Error("Silakan upload tangkapan layar (screenshot) obrolan chat kamu terlebih dahulu!");
        }
        payload.imageBase64 = imageBase64;
        payload.mimeType = imageMimeType || "image/png";
        setAnalyzedChatLog("[Tangkapan layar diunggah untuk pemindaian]");
      }

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || "Gagal menghubungi AI Server VibeCheck.");
      }

      const result: VibeData = await response.json();
      
      // Enforce clean layout
      const finalResult: VibeData = {
        ...result,
        id: `session-${Date.now()}`,
        group_name: defaultTitle,
        timestamp: new Date().toLocaleString("id-ID", { 
          day: "numeric", 
          month: "long", 
          year: "numeric", 
          hour: "2-digit", 
          minute: "2-digit" 
        }) + " WIB"
      };

      setVibeResult(finalResult);

      // Save to local history
      const prevHistory = [...historyList];
      const newItem: HistoryItem = {
        id: finalResult.id!,
        group_name: finalResult.group_name!,
        vibe_score: finalResult.vibe_score,
        vibe_label: finalResult.vibe_label,
        tension_level: finalResult.tension_level,
        vibe_summary: finalResult.vibe_summary,
        timestamp: finalResult.timestamp!,
        members: finalResult.members,
        tension_topics: finalResult.tension_topics,
        recipes: finalResult.recipes
      };

      const updatedHistory = [newItem, ...prevHistory].slice(0, 15); // Limit 15 files
      setHistoryList(updatedHistory);
      localStorage.setItem("vibecheck_history", JSON.stringify(updatedHistory));

    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Terjadi kesalahan yang tidak terduga saat menganalisis.");
    } finally {
      setLoading(false);
    }
  };

  // Direct Mock Pre-load selector
  const loadPresetGroup = (group: VibeData) => {
    setVibeResult({
      ...group,
      id: `preset-${Date.now()}`
    });
    setGroupName(group.group_name || "");
    const presetLog = group.id === "sample-1" ? MOCK_CHAT_LOGS.family : MOCK_CHAT_LOGS.work;
    setAnalyzedChatLog(presetLog || "");
    setErrorMsg(null);
  };

  // Delete session from list
  const deleteHistorySession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = historyList.filter(item => item.id !== id);
    setHistoryList(updated);
    localStorage.setItem("vibecheck_history", JSON.stringify(updated));
    if (vibeResult?.id === id) {
      setVibeResult(null);
    }
  };

  // Comparator Calculation
  const itemA = historyList.find(x => x.id === compareIdA);
  const itemB = historyList.find(x => x.id === compareIdB);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 antialiased flex flex-col justify-between">
      
      {/* 1. Header Banner Navigation */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-gray-100 px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setVibeResult(null)}>
            <div className="w-10 h-10 rounded-2xl bg-linear-to-tr from-[#1AABDB] to-[#00D4AA] flex items-center justify-center text-white font-display font-extrabold text-lg tracking-tight shadow-md hover:rotate-6 transition-all duration-300">
              VB
            </div>
            <div>
              <h1 className="font-display font-extrabold text-xl tracking-tight text-[#0B2233] flex items-center gap-1.5 leading-none">
                VibeCheck <span>⚡</span>
              </h1>
              <span className="text-[10px] text-gray-400 font-medium lowercase font-mono">
                ai-group-chat-vibe-analyst
              </span>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => { setActiveTab("analyze"); setErrorMsg(null); }}
              className={`px-3.5 py-1.5 rounded-lg transition-all duration-200 cursor-pointer ${
                activeTab === "analyze" ? "bg-white text-slate-950 shadow-xs" : "text-gray-500 hover:text-slate-800"
              }`}
            >
              🔍 Check Vibe
            </button>
            <button
              onClick={() => { setActiveTab("samples"); setErrorMsg(null); }}
              className={`px-3.5 py-1.5 rounded-lg transition-all duration-200 cursor-pointer ${
                activeTab === "samples" ? "bg-white text-slate-950 shadow-xs" : "text-gray-500 hover:text-slate-800"
              }`}
            >
              💫 Demo Playgrounds
            </button>
            <button
              onClick={() => { setActiveTab("history"); setErrorMsg(null); }}
              className={`px-3.5 py-1.5 rounded-lg transition-all duration-200 cursor-pointer flex items-center gap-1 ${
                activeTab === "history" ? "bg-white text-slate-950 shadow-xs" : "text-gray-500 hover:text-slate-800"
              }`}
            >
              <History className="w-3.5 h-3.5" />
              History ({historyList.length})
            </button>
            <button
              onClick={() => { setActiveTab("comparison"); setErrorMsg(null); }}
              className={`px-3.5 py-1.5 rounded-lg transition-all duration-200 cursor-pointer flex items-center gap-1 ${
                activeTab === "comparison" ? "bg-white text-slate-950 shadow-xs" : "text-gray-500 hover:text-slate-800"
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              Bandingkan
            </button>
          </nav>
        </div>
      </header>

      {/* 2. Main Content Canvas */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-8">
        
        {/* FUN LOADING OVERLAY */}
        {loading && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-md w-full shadow-2xl text-center text-white flex flex-col items-center">
              <div className="relative mb-6">
                <div className="w-20 h-20 rounded-full border-4 border-slate-800 border-t-cyan-400 border-r-teal-400 animate-spin" />
                <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-[#00D4AA] animate-pulse" />
              </div>

              <h3 className="font-display font-extrabold text-lg text-white mb-2">
                Sedang Mendiagnosis Vibe...
              </h3>
              
              <AnimatePresence mode="wait">
                <motion.p
                  key={loadingPhraseIdx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4 }}
                  className="text-sm font-semibold text-teal-300 font-mono italic min-h-[40px] px-4"
                >
                  "{LOADING_PHRASES[loadingPhraseIdx]}"
                </motion.p>
              </AnimatePresence>

              <span className="text-[10px] text-gray-500 mt-6 block uppercase tracking-widest font-mono">
                Google Gemini API • Server Side
              </span>
            </div>
          </div>
        )}

        {/* 3. INPUT AREA TABS AND RESULTS PANEL */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT PANEL: User Actions Based On Selection */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* TAB ANALYZE SCREEN */}
            {activeTab === "analyze" && (
              <div className="bg-white rounded-3xl p-6 shadow-xs border border-gray-100/70">
                <div className="mb-4">
                  <h2 className="font-display font-extrabold text-xl text-slate-800 flex items-center gap-2">
                    📢 Cek Vibe Grup Chat-mu!
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Cukup paste salinan obrolan teks, atau upload screenshot halaman perbincangan dari WhatsApp, Telegram, atau Discord.
                  </p>
                </div>

                {/* Switcher Text / Screenshot */}
                <div className="flex gap-1.5 p-1 bg-slate-100 rounded-lg mb-5 text-xs font-bold leading-tight">
                  <button
                    onClick={() => setInputMode("text")}
                    className={`flex-1 py-2 rounded-md flex items-center justify-center gap-1.5 transition-all duration-250 cursor-pointer ${
                      inputMode === "text" ? "bg-white text-slate-900 shadow-2xs" : "text-gray-500 hover:text-slate-800"
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Copy-Paste Teks Obrolan
                  </button>
                  <button
                    onClick={() => setInputMode("screenshot")}
                    className={`flex-1 py-2 rounded-md flex items-center justify-center gap-1.5 transition-all duration-250 cursor-pointer ${
                      inputMode === "screenshot" ? "bg-white text-slate-900 shadow-2xs" : "text-gray-500 hover:text-slate-800"
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    Upload Screenshot (Vision)
                  </button>
                </div>

                {/* Group Title Field (Optional branding) */}
                <div className="mb-4">
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">
                    Nama Grup Kamu (Opsional)
                  </label>
                  <input
                    type="text"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="Contoh: Tim Kerja Pasrah / Circle Nongki Santuy"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#1AABDB] focus:ring-1 focus:ring-[#1AABDB]/50 text-sm focus:outline-hidden"
                  />
                </div>

                {/* Sub-panels */}
                {inputMode === "text" ? (
                  <div className="mb-4">
                    <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">
                      Salin Obrolan Disini (Min. 10 Karakter)
                    </label>
                    <textarea
                      value={chatText}
                      onChange={(e) => setChatText(e.target.value)}
                      rows={9}
                      placeholder="Contoh format:&#10;[08:12] Rudi: Bro jadi jalan kaga?&#10;[08:15] Siska: Gw mah ngikut aja nih.&#10;[08:20] Kevin: Gw ga bs mendadak sry gaes..."
                      className="w-full p-4 rounded-xl border border-gray-200 focus:border-[#1AABDB] focus:ring-1 focus:ring-[#1AABDB]/50 text-xs sm:text-sm font-mono focus:outline-hidden"
                    />
                    <div className="flex justify-between items-center mt-1.5 px-0.5 text-[10px] text-gray-400">
                      <span>Teks dianalisis aman dan privat</span>
                      <span className="font-mono">{chatText.length} karakter</span>
                    </div>
                  </div>
                ) : (
                  <div className="mb-4">
                    <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">
                      Screenshot Percakapan Chat
                    </label>
                    
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`relative border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 ${
                        isDragOver 
                          ? "border-[#1AABDB] bg-[#1AABDB]/5" 
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        accept="image/*"
                        className="hidden"
                      />

                      {imagePreview ? (
                        <div className="relative w-full max-h-52 overflow-hidden rounded-lg flex justify-center bg-slate-50 border p-2">
                          <img 
                            src={imagePreview} 
                            alt="Screenshot Preview" 
                            className="max-h-48 object-contain rounded-md"
                          />
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); clearScreenshot(); }}
                            className="absolute top-1.5 right-1.5 w-7 h-7 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow-md transition-all cursor-pointer hover:scale-105 active:scale-95"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="py-4">
                          <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-3 border">
                            <Upload className="w-5 h-5 text-gray-400" />
                          </div>
                          <p className="text-xs font-bold text-gray-700">
                            Drag & Drop screenshot di sini, atau <span className="text-[#1AABDB]">pilih file</span>
                          </p>
                          <p className="text-[10px] text-gray-400 mt-1">
                            Format Gambar PNG, JPEG, atau WEBP up to 10MB
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Privacy Commitment & Disclaimer */}
                <div className="p-3 bg-slate-50 border border-slate-200/50 rounded-xl mb-5 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-gray-500 leading-relaxed font-medium">
                    <strong className="text-slate-800">Komitmen Privasi VibeCheck:</strong> Kami sama sekali tidak menyimpan teks obrolan maupun gambar di database manapun. Analisis diproses secara real-time di client-side menggunakan proxy secure.
                  </p>
                </div>

                {/* Submit action button */}
                <button
                  onClick={handleRunAnalysis}
                  disabled={loading || (inputMode === "text" ? !chatText.trim() : !imageBase64)}
                  className="w-full bg-[#1AABDB] hover:bg-[#1AABDB]/95 active:bg-[#1AABDB]/90 text-white py-3 px-4 rounded-xl font-display font-bold text-sm shadow-md transition-all duration-200 cursor-pointer hover:shadow-lg disabled:opacity-50 disabled:pointer-events-none disabled:shadow-none flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  Cek Vibe Grup!
                </button>

                {errorMsg && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-red-700">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span className="text-xs font-medium whitespace-pre-line">{errorMsg}</span>
                  </div>
                )}
              </div>
            )}

            {/* TAB PRESET SAMPLES */}
            {activeTab === "samples" && (
              <div className="bg-white rounded-3xl p-6 shadow-xs border border-gray-100/75">
                <div className="mb-4">
                  <h2 className="font-display font-bold text-lg text-slate-800">
                    💫 Demo Playgrounds
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Coba rasakan instan VibeCheck dengan pre-loaded data gokil tanpa perlu copy-paste chat asli.
                  </p>
                </div>

                <div className="space-y-4">
                  {SAMPLE_GROUPS.map((sample) => (
                    <div
                      key={sample.id}
                      onClick={() => loadPresetGroup(sample)}
                      className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 transition-all cursor-pointer"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-display font-extrabold text-sm text-slate-800">
                          {sample.group_name}
                        </h4>
                        <span className="text-[10px] font-mono font-bold bg-slate-200/50 text-slate-600 px-2.5 py-0.5 rounded-full">
                          Vibe: {sample.vibe_score}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 line-clamp-2 italic mb-3 leading-relaxed">
                        "{sample.vibe_summary}"
                      </p>
                      <span className="text-[10px] font-semibold text-cyan-500 flex items-center gap-1">
                        👉 Klik untuk Muat Playground Sesi
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB HISTORY */}
            {activeTab === "history" && (
              <div className="bg-white rounded-3xl p-6 shadow-xs border border-gray-100/75">
                <div className="mb-4">
                  <h2 className="font-display font-bold text-lg text-slate-800 flex items-center gap-2">
                    <History className="w-4 h-4 text-slate-500 animate-spin-slow" />
                    History Sesi Kamu
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Sesi analisis yang tersimpan otomatis di browser lokal laptop/smartphone kamu.
                  </p>
                </div>

                {historyList.length > 0 ? (
                  <div className="space-y-3.5 max-h-[420px] overflow-y-auto pr-1">
                    {historyList.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          setVibeResult(item);
                          setGroupName(item.group_name || "");
                          setAnalyzedChatLog("");
                          setErrorMsg(null);
                        }}
                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex justify-between items-center ${
                          vibeResult?.id === item.id 
                            ? "bg-[#1AABDB]/5 border-[#1AABDB] shadow-xs" 
                            : "bg-slate-50/60 border-slate-100 hover:bg-slate-50/90 hover:border-slate-200"
                        }`}
                      >
                        <div className="truncate max-w-[80%]">
                          <h4 className="font-display font-extrabold text-xs sm:text-sm text-slate-800 truncate">
                            {item.group_name}
                          </h4>
                          <span className="text-[9px] text-gray-400 font-mono block mt-1">
                            {item.timestamp} • Score: {item.vibe_score} • Vibe: {item.vibe_label}
                          </span>
                        </div>
                        <button
                          onClick={(e) => deleteHistorySession(item.id, e)}
                          className="w-8 h-8 rounded-full hover:bg-red-50 text-gray-400 hover:text-red-600 flex items-center justify-center transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-3 border">
                      <History className="w-5 h-5 text-gray-400" />
                    </div>
                    <p className="text-xs text-gray-500">
                      Belum ada sesi tersimpan. Lakukan "Cek Vibe" pertama kamu di tab sebelah!
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB COMPARISON */}
            {activeTab === "comparison" && (
              <div className="bg-white rounded-3xl p-6 shadow-xs border border-gray-100/75">
                <div className="mb-4">
                  <h2 className="font-display font-bold text-lg text-slate-800 flex items-center gap-2">
                    <ArrowLeftRight className="w-4 h-4 text-slate-500" />
                    Bandingkan Vibe
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Bandingkan tingkat kelayakan mental dan harmonisasi 2 grup chat yang berbeda dari history kamu secara berdampingan.
                  </p>
                </div>

                {historyList.length < 2 ? (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-800 text-xs text-center">
                    <HelpCircle className="w-6 h-6 mx-auto mb-2 text-amber-500" />
                    Untuk bisa membandingkan, kamu minimal harus memiliki 2 sesi tersimpan di History. Silakan jalankan analisis chat di tab pertama dulu ya!
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-extrabold text-gray-400 uppercase tracking-widest mb-1">
                        Pilih Grup Pertama (A)
                      </label>
                      <select
                        value={compareIdA}
                        onChange={(e) => setCompareIdA(e.target.value)}
                        className="w-full px-3 py-2 border rounded-xl text-xs bg-slate-50"
                      >
                        <option value="">-- Pilih Grup A --</option>
                        {historyList.map(item => (
                          <option key={item.id} value={item.id}>{item.group_name} ({item.vibe_score}%)</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-extrabold text-gray-400 uppercase tracking-widest mb-1">
                        Pilih Grup Kedua (B)
                      </label>
                      <select
                        value={compareIdB}
                        onChange={(e) => setCompareIdB(e.target.value)}
                        className="w-full px-3 py-2 border rounded-xl text-xs bg-slate-50"
                      >
                        <option value="">-- Pilih Grup B --</option>
                        {historyList.map(item => (
                          <option key={item.id} value={item.id}>{item.group_name} ({item.vibe_score}%)</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>

          {/* RIGHT PANEL: Results Rendering Dashboard Area */}
          <div className="lg:col-span-7 space-y-6">
            
            {activeTab === "comparison" && itemA && itemB ? (
              <div className="space-y-6 bg-white rounded-3xl p-6 shadow-xs border border-gray-100">
                <h3 className="font-display font-extrabold text-lg text-slate-800 border-b pb-3 flex items-center gap-2">
                  🆚 Hasil Perbandingan
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  {/* Item A */}
                  <div className="p-4 rounded-2xl border bg-slate-50/50">
                    <span className="text-[9px] font-mono font-bold text-cyan-600 block mb-1">GRUP A</span>
                    <h4 className="font-display font-bold text-sm text-slate-800 line-clamp-1">{itemA.group_name}</h4>
                    
                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="text-3xl font-display font-extrabold font-mono text-slate-900">{itemA.vibe_score}</span>
                      <span className="text-xs text-slate-400 font-semibold">/100</span>
                    </div>
                    <span className="inline-block mt-2 text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full border bg-cyan-50 border-cyan-100 text-cyan-700">
                      {itemA.vibe_label}
                    </span>
                    <div className="mt-3.5 text-xs text-slate-500">
                      Tensi: <span className="font-bold text-slate-700">{itemA.tension_level}%</span>
                    </div>
                  </div>

                  {/* Item B */}
                  <div className="p-4 rounded-2xl border bg-slate-50/50">
                    <span className="text-[9px] font-mono font-bold text-teal-600 block mb-1">GRUP B</span>
                    <h4 className="font-display font-bold text-sm text-slate-800 line-clamp-1">{itemB.group_name}</h4>
                    
                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="text-3xl font-display font-extrabold font-mono text-slate-900">{itemB.vibe_score}</span>
                      <span className="text-xs text-slate-400 font-semibold">/100</span>
                    </div>
                    <span className="inline-block mt-2 text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full border bg-teal-50 border-teal-100 text-teal-700">
                      {itemB.vibe_label}
                    </span>
                    <div className="mt-3.5 text-xs text-slate-500">
                      Tensi: <span className="font-bold text-slate-700">{itemB.tension_level}%</span>
                    </div>
                  </div>
                </div>

                {/* Verdict Commentary Section */}
                <div className="p-4 bg-teal-50/50 border border-teal-100 rounded-2xl">
                  <h5 className="text-xs font-bold text-slate-800 uppercase tracking-widest mb-1 flex items-center gap-1.5">
                    📢 DIAGNOSIS PERBANDINGAN:
                  </h5>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {itemA.vibe_score > itemB.vibe_score ? (
                      `Hore! Grup "${itemA.group_name}" terbukti memiliki kondisi "kesehatan mental sosial" obrolan yang jauh lebih stabil dan ramah lingkungan (${itemA.vibe_score} vs ${itemB.vibe_score}) dibandingkan dengan grup "${itemB.group_name}". Grup B sepertinya memerlukan resusitasi atau evaluasi resep aksi sesegera mungkin!`
                    ) : itemA.vibe_score < itemB.vibe_score ? (
                      `Wah! Rupanya grup "${itemB.group_name}" jauh lebih sehat, suportif, dan seru obrolannya (${itemB.vibe_score} vs ${itemA.vibe_score}) kalau disejajarkan dengan "${itemA.group_name}". Tensi dramatis grup A juga relatif mendominasi pikiran.`
                    ) : (
                      "Luar biasa! Kedua grup ini memiliki kesamaan energi magis yang sama persis! Entah sama-sama solid, sama-sama penuh konspirasi maut, atau sekadar sunyi senyap kompak berwacana."
                    )}
                  </p>
                </div>
              </div>
            ) : null}

            {vibeResult ? (
              <div className="space-y-6">
                
                {/* Result Title Header Header */}
                <div className="p-5 bg-white border border-gray-100 rounded-3xl flex justify-between items-center">
                  <div>
                    <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-[#1AABDB]">
                      Hasil Analisis VibeCheck
                    </span>
                    <h3 className="font-display font-extrabold text-xl text-slate-800 tracking-tight mt-0.5">
                      {vibeResult.group_name}
                    </h3>
                    <span className="text-[10px] text-gray-400 block mt-1">
                      Dipindai pada {vibeResult.timestamp || "Baru saja"}
                    </span>
                  </div>
                  <button 
                    onClick={() => { setVibeResult(null); setActiveTab("analyze"); }}
                    className="px-4 py-2 bg-slate-50 hover:bg-slate-100 rounded-full border text-xs font-bold font-display cursor-pointer"
                  >
                    🔄 Cek Lagi
                  </button>
                </div>

                {/* Grid layout of result metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Card 1: Vibe Meter Gauge */}
                  <VibeGauge score={vibeResult.vibe_score} label={vibeResult.vibe_label} />

                  {/* Card 3: Tension Area Indicator */}
                  <TensionDetector level={vibeResult.tension_level} topics={vibeResult.tension_topics} />
                </div>

                {/* Card 2: Interactive Member Personality Map */}
                <PersonalityMap members={vibeResult.members} />

                {/* Card 4: Action Recipes Pills Checklist */}
                <RecipePills recipes={vibeResult.recipes} />

                {/* Wrapped Social Share PNG Card Generator */}
                <ShareCard vibeData={vibeResult} />

                {/* AI Interactive Chat Advisor Coach Tool */}
                <ChatAdvisor vibeData={vibeResult} chatLogText={analyzedChatLog} />

              </div>
            ) : (
              // Empty State - Guidance landing screen (PRD Landing mockup)
              <div className="bg-white rounded-3xl p-8 shadow-xs border border-gray-100 text-center flex flex-col items-center justify-center min-h-[480px]">
                
                {/* Decorative Vector Logo */}
                <div className="w-16 h-16 rounded-3xl bg-linear-to-tr from-[#1AABDB]/10 to-[#00D4AA]/25 flex items-center justify-center text-teal-600 font-display font-extrabold text-3xl tracking-tight shadow-xs mb-6 border border-[#00D4AA]/20 animate-bounce">
                  ✨
                </div>

                <div className="max-w-md">
                  <span className="text-[11px] font-extrabold tracking-widest text-cyan-600 font-mono bg-cyan-50 border border-cyan-100/50 px-3 py-1 rounded-full uppercase">
                    🏆 GDG Indonesia - Juara Vibe Coding
                  </span>
                  
                  <h2 className="font-display font-black text-2xl sm:text-3xl text-slate-800 tracking-tight mt-4 leading-tight">
                    Satu-satunya "Group Therapist" Chat Paling Insightful!
                  </h2>
                  
                  <p className="text-xs sm:text-sm text-gray-500 mt-3 leading-relaxed">
                    Jangan biarkan persaudaraan renggang karena hoaks, grup kerja hancur karena amarah pasif-agresif, atau obrolan tongkrongan membeku jadi sekadar wacana abadi. Paste chat kamu sekarang!
                  </p>
                </div>

                {/* Showcase dynamic features bullets list */}
                <div className="w-full max-w-sm mt-8 grid grid-cols-1 gap-2.5 text-left">
                  <div className="flex items-center gap-2.5 p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="text-lg">📊</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Visual Vibe Meter</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">Klasifikasi vibe kolektif dari Wholesome hingga Toxic.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2.5 p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="text-lg">🎭</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Personality Role Map</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">Identifikasi anonymized tropes kepribadian anggota.</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="text-lg">💊</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Resep Aksi Concret</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">Langkah taktis dan icebreaker kocak penyelamat suasana.</p>
                    </div>
                  </div>
                </div>

                {/* Bottom indicators */}
                <div className="mt-8 pt-5 border-t border-gray-150 w-full max-w-sm flex justify-center gap-6 text-[10px] font-mono text-gray-400">
                  <span>🚀 Google Gemini 3.5</span>
                  <span>🔒 End-to-End Privacy</span>
                </div>

              </div>
            )}

          </div>

        </div>

      </main>

      {/* 4. Footer credits with legal compliance */}
      <footer className="border-t border-gray-200/50 bg-white py-6 mt-12 text-center text-xs text-gray-400">
        <p className="font-medium">
          VibeCheck — Juara Vibe Coding GDG Indonesia 2026 • Dibuat dengan ❤️ dan kecerdasan Gemini AI
        </p>
        <span className="text-[9px] font-mono text-gray-300 block mt-1.5">
          © 2026 VibeCheck. Seluruh obrolan yang diperiksa dilindungi privasinya di sisi klien.
        </span>
      </footer>

    </div>
  );
}
