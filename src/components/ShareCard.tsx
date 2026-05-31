import React, { useRef, useState } from "react";
import { Download, Sparkles, Image as ImageIcon } from "lucide-react";
import html2canvas from "html2canvas";
import { VibeData } from "../types";

interface ShareCardProps {
  vibeData: VibeData;
}

export default function ShareCard({ vibeData }: ShareCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const getVibeEmoji = (label: string) => {
    const l = label.toLowerCase();
    if (l.includes("toxic")) return "🔥";
    if (l.includes("overthink")) return "🫣";
    if (l.includes("support")) return "💖";
    if (l.includes("chaotic")) return "🤪";
    if (l.includes("dead")) return "🪦";
    return "✨";
  };

  const getVibeGradient = (label: string) => {
    const l = label.toLowerCase();
    if (l.includes("toxic")) return "from-red-500 to-orange-500";
    if (l.includes("overthink")) return "from-purple-500 to-indigo-600";
    if (l.includes("support")) return "from-emerald-400 to-teal-500";
    if (l.includes("chaotic")) return "from-amber-400 to-orange-500";
    if (l.includes("dead")) return "from-slate-400 to-slate-600";
    return "from-cyan-400 to-emerald-400";
  };

  const getVibeGradientStyle = (label: string) => {
    const l = label.toLowerCase();
    if (l.includes("toxic")) return { background: "linear-gradient(135deg, #EF4444, #F97316)" };
    if (l.includes("overthink")) return { background: "linear-gradient(135deg, #A855F7, #4F46E5)" };
    if (l.includes("support")) return { background: "linear-gradient(135deg, #34D399, #14B8A6)" };
    if (l.includes("chaotic")) return { background: "linear-gradient(135deg, #FBBF24, #F97316)" };
    if (l.includes("dead")) return { background: "linear-gradient(135deg, #94A3B8, #475569)" };
    return { background: "linear-gradient(135deg, #22D3EE, #34D399)" };
  };

  const downloadShareCard = async () => {
    if (!cardRef.current) return;
    let restoreStyleSheets: (() => void) | null = null;
    try {
      setIsExporting(true);
      
      // Wait slightly for any font layout to finalize
      await new Promise((resolve) => setTimeout(resolve, 300));

      // Temporarily monkey-patch cssRules getters, cssText, and computed styles to clean oklab/oklch values
      const restores: Array<() => void> = [];

      // 1. Patch CSSRule.prototype.cssText
      if (typeof CSSRule !== 'undefined' && CSSRule.prototype) {
        try {
          const descriptor = Object.getOwnPropertyDescriptor(CSSRule.prototype, "cssText");
          if (descriptor && descriptor.get) {
            Object.defineProperty(CSSRule.prototype, "cssText", {
              get() {
                try {
                  const val = descriptor.get!.call(this);
                  if (val && typeof val === 'string' && (val.includes('oklch') || val.includes('oklab'))) {
                    return val
                      .replace(/oklch\([^)]+\)/g, 'rgba(0,0,0,0)')
                      .replace(/oklab\([^)]+\)/g, 'rgba(0,0,0,0)');
                  }
                  return val;
                } catch (e) {
                  return "";
                }
              },
              configurable: true,
            });
            restores.push(() => {
              Object.defineProperty(CSSRule.prototype, "cssText", descriptor);
            });
          }
        } catch (e) {
          // ignore
        }
      }

      // 2. Patch CSSStyleDeclaration.prototype.getPropertyValue
      if (typeof CSSStyleDeclaration !== 'undefined' && CSSStyleDeclaration.prototype) {
        try {
          const descriptor = Object.getOwnPropertyDescriptor(CSSStyleDeclaration.prototype, "getPropertyValue");
          if (descriptor && descriptor.value) {
            CSSStyleDeclaration.prototype.getPropertyValue = function(this: any, propertyName: string) {
              try {
                const val = descriptor.value.call(this, propertyName);
                if (val && typeof val === 'string' && (val.includes('oklch') || val.includes('oklab'))) {
                  return val
                    .replace(/oklch\([^)]+\)/g, 'rgba(0,0,0,0)')
                    .replace(/oklab\([^)]+\)/g, 'rgba(0,0,0,0)');
                }
                return val;
              } catch (e) {
                return "";
              }
            };
            restores.push(() => {
              Object.defineProperty(CSSStyleDeclaration.prototype, "getPropertyValue", descriptor);
            });
          }
        } catch (e) {
          // ignore
        }
      }

      // 3. Patch window.getComputedStyle
      if (typeof window !== 'undefined' && window.getComputedStyle) {
        try {
          const originalGetComputedStyle = window.getComputedStyle;
          (window as any).getComputedStyle = function(element: any, pseudoElement: any) {
            try {
              const style = originalGetComputedStyle.call(this, element, pseudoElement);
              return new Proxy(style, {
                get(target, prop) {
                  if (prop === 'getPropertyValue') {
                    return function(propertyName: string) {
                      const value = target.getPropertyValue(propertyName);
                      if (value && typeof value === 'string' && (value.includes('oklch') || value.includes('oklab'))) {
                        return value
                          .replace(/oklch\([^)]+\)/g, 'rgba(0,0,0,0)')
                          .replace(/oklab\([^)]+\)/g, 'rgba(0,0,0,0)');
                      }
                      return value;
                    };
                  }
                  const value = (target as any)[prop];
                  if (value && typeof value === 'string' && (value.includes('oklch') || value.includes('oklab'))) {
                    return value
                      .replace(/oklch\([^)]+\)/g, 'rgba(0,0,0,0)')
                      .replace(/oklab\([^)]+\)/g, 'rgba(0,0,0,0)');
                  }
                  if (typeof value === 'function') {
                    return value.bind(target);
                  }
                  return value;
                }
              });
            } catch (e) {
              return originalGetComputedStyle.call(this, element, pseudoElement);
            }
          };
          restores.push(() => {
            window.getComputedStyle = originalGetComputedStyle;
          });
        } catch (e) {
          // ignore
        }
      }

      // 4. Patch cssRules on StyleSheet proto
      const patchRules = (proto: any) => {
        try {
          const descriptor = Object.getOwnPropertyDescriptor(proto, "cssRules");
          if (descriptor && descriptor.get) {
            Object.defineProperty(proto, "cssRules", {
              get() {
                try {
                  const rules = descriptor.get!.call(this);
                  if (!rules) return [];
                  const mapped = Array.from(rules).map((rule: any) => {
                    return new Proxy(rule, {
                      get(target, prop) {
                        if (prop === 'cssText') {
                          const text = target.cssText || "";
                          if (text.includes("oklab") || text.includes("oklch")) {
                            return text
                              .replace(/oklch\([^)]+\)/g, 'rgba(0,0,0,0)')
                              .replace(/oklab\([^)]+\)/g, 'rgba(0,0,0,0)');
                          }
                          return text;
                        }
                        const val = target[prop];
                        if (typeof val === 'function') return val.bind(target);
                        return val;
                      }
                    });
                  });
                  const ruleList = [...mapped] as any;
                  ruleList.item = (index: number) => mapped[index];
                  return ruleList;
                } catch (err) {
                  return [];
                }
              },
              configurable: true,
            });
            restores.push(() => {
              Object.defineProperty(proto, "cssRules", descriptor);
            });
          }
        } catch (e) {
          // ignore
        }
      };

      if (typeof CSSStyleSheet !== 'undefined') patchRules(CSSStyleSheet.prototype);
      if (typeof CSSGroupingRule !== 'undefined') patchRules(CSSGroupingRule.prototype);
      if (typeof CSSMediaRule !== 'undefined') patchRules(CSSMediaRule.prototype);

      restoreStyleSheets = () => {
        restores.forEach(r => {
          try {
            r();
          } catch (e) {
            // ignore
          }
        });
      };
      
      const canvas = await html2canvas(cardRef.current, {
        useCORS: true,
        allowTaint: true,
        scale: 2, // Higher density output for social media resolution
        backgroundColor: "#0B2233"
      });
      
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      
      // Sanitized group name for file saving
      const sanitizedGroupName = vibeData.group_name
        ? vibeData.group_name.replace(/[^\w\s-]/gi, "").trim().substring(0, 15)
        : "grup-recap";
      
      link.download = `VibeCheck_Recap_${sanitizedGroupName}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error("Gagal mendownload kartu:", error);
      alert("Gagal mendownload kartu. Silakan screenshot manual halaman ini untuk membagikan hasil!");
    } finally {
      if (restoreStyleSheets) {
        try {
          restoreStyleSheets();
        } catch (e) {
          console.error("Gagal mengembalikan styleSheets patch:", e);
        }
      }
      setIsExporting(false);
    }
  };

  const grad = getVibeGradient(vibeData.vibe_label);
  const emoji = getVibeEmoji(vibeData.vibe_label);

  return (
    <div id="share-card-container" className="flex flex-col items-center gap-4 bg-white/40 p-6 rounded-3xl border border-dashed border-gray-200">
      <div className="text-center max-w-sm">
        <h4 className="font-display font-bold text-gray-800 text-sm flex items-center justify-center gap-1.5">
          <Sparkles className="w-4 h-4 text-cyan-500 animate-spin" />
          Share Your Group wrapped!
        </h4>
        <p className="text-xs text-gray-500 mt-1">
          Hasilkan kartu format 16:9 bernuansa estetik ala Spotify Wrapped untuk dibagikan ke Instastory, Twitter, atau WhatsApp.
        </p>
      </div>

      {/* RENDER TARGET - Styled 16:9 Landscape Card (Drawn off-screen/inline) */}
      <div className="w-full overflow-x-auto no-scrollbar py-2 flex justify-center">
        {/* We fix the dimension for 16:9 layout generation (800x450 width-height) */}
        <div
          ref={cardRef}
          className="w-[800px] h-[450px] shrink-0 bg-[#0B2233] p-8 text-white relative overflow-hidden select-none flex flex-col justify-between font-sans border-4 border-white/5 rounded-3xl"
          style={{ fontFeatureSettings: '"cv02", "cv03", "cv04"' }}
        >
          {/* Ambient Lighting Backdrop Blobs */}
          <div className="absolute top-[-100px] left-[-100px] w-64 h-64 rounded-full filter blur-[80px]" style={{ backgroundColor: "rgba(6, 182, 212, 0.25)" }} />
          <div className="absolute bottom-[-100px] right-[-100px] w-72 h-72 rounded-full filter blur-[90px]" style={{ backgroundColor: "rgba(20, 184, 166, 0.2)" }} />
          <div className="absolute top-[20%] right-[10%] w-48 h-48 rounded-full filter blur-[80px]" style={{ backgroundColor: "rgba(168, 85, 247, 0.1)" }} />

          {/* Decorative Lines */}
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

          {/* Core Wrapped Header */}
          <div className="relative flex justify-between items-start z-10">
            <div>
              <span className="text-[11px] font-mono tracking-widest text-[#00D4AA] font-bold uppercase block mb-1">
                ✦ VIBECHECK RECAP 2026
              </span>
              <h2 className="font-display font-extrabold text-2xl tracking-tight text-white max-w-[480px] leading-tight truncate">
                {vibeData.group_name || "Grup Chat Rahasia 🤫"}
              </h2>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-3.5 py-1 rounded-full border border-white/20 text-xs font-display font-bold tracking-wider text-cyan-300">
              ⚡ TENSION: {vibeData.tension_level}%
            </div>
          </div>

          {/* Main Visual Content (Score and Mini Maps) */}
          <div className="relative flex items-center justify-between z-10 my-auto">
            {/* Left Big Giant Badge */}
            <div className="flex items-center gap-6">
              <div 
                className="w-32 h-32 rounded-full flex items-center justify-center font-display font-extrabold text-5xl text-[#0B2233] shadow-lg shadow-teal-500/10 shrink-0 relative border-[6px] border-white/10"
                style={getVibeGradientStyle(vibeData.vibe_label)}
              >
                {vibeData.vibe_score}
                <div className="absolute -bottom-1 -right-1 bg-white p-1 rounded-full text-lg shadow-sm">
                  {emoji}
                </div>
              </div>

              <div>
                <span className="text-[10px] tracking-widest font-mono text-[#1AABDB] font-bold uppercase block mb-1">
                  Kolektif Vibe:
                </span>
                <h3 className="font-display text-4xl font-extrabold tracking-tight uppercase leading-none text-white">
                  {vibeData.vibe_label}
                </h3>
                <p className="text-xs text-slate-300 max-w-[320px] mt-2 italic leading-relaxed">
                  "{vibeData.vibe_summary}"
                </p>
              </div>
            </div>

            {/* Right Mini Personality Map / Roles Column */}
            <div className="space-y-3.5 min-w-[240px] max-w-[280px]">
              <span className="text-[10px] tracking-widest font-mono text-[#00D4AA] font-bold uppercase block pb-1 border-b border-white/10">
                🎭 Peran Tergokil Grup:
              </span>
              <div className="space-y-2">
                {vibeData.members.slice(0, 3).map((m, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-white/5 rounded-lg p-2 border border-white/5">
                    <div className="w-5 h-5 rounded-full bg-[#1AABDB]/30 flex items-center justify-center text-[10px] font-bold text-[#D6F1FA]">
                      {m.name.charAt(0)}
                    </div>
                    <div className="truncate">
                      <span className="block text-[10px] font-bold text-white truncate max-w-[190px] -mb-0.5">{m.role}</span>
                      <span className="block text-[8px] text-slate-400 capitalize truncate max-w-[190px]">{m.name}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Social Tag Bottom Footer */}
          <div className="relative border-t border-white/10 pt-4 flex justify-between items-center z-10 text-slate-400 font-mono text-[10px]">
            <div className="flex items-center gap-1 text-[#00D4AA] font-bold">
              <span>💎</span>
              <span>vibecheck.run</span>
            </div>
            <div>
              Dibuat dengan <span className="text-pink-500">❤️</span> & <span>Gemini 3.5 AI</span>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={downloadShareCard}
        disabled={isExporting}
        className="w-full sm:w-auto px-6 py-3 rounded-full bg-linear-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white font-display font-extrabold text-sm shadow-md flex items-center justify-center gap-2.5 transition-all duration-300 scale-102 hover:scale-105 active:scale-98 disabled:opacity-75 disabled:pointer-events-none"
      >
        <Download className={`w-4 h-4 ${isExporting ? "animate-bounce" : ""}`} />
        {isExporting ? "Sedang Mengekspor..." : "Download Share Card (PNG)"}
      </button>
    </div>
  );
}
