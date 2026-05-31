import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

interface VibeGaugeProps {
  score: number;
  label: string;
}

export default function VibeGauge({ score, label }: VibeGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    // Animate score number on mount or change
    setAnimatedScore(0);
    const duration = 1200; // ms
    const increment = score / (duration / 16);
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= score) {
        clearInterval(timer);
        setAnimatedScore(score);
      } else {
        setAnimatedScore(Math.floor(current));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [score]);

  // Determine colors based on Vibe Label
  const getVibeConfig = (vibeLabel: string) => {
    const cleaned = vibeLabel.toLowerCase().trim();
    if (cleaned.includes("toxic")) {
      return {
        bg: "bg-red-50 text-red-700 border-red-200",
        gradient: "from-red-500 to-orange-600",
        trail: "#FEE2E2",
        color: "#EF4444",
        desc: "Drama alert! Suasana grup memanas penuh perdebatan sengit atau komentar pasif-agresif.",
        emoji: "🔥☠️"
      };
    } else if (cleaned.includes("overthinking") || cleaned.includes("overthink")) {
      return {
        bg: "bg-purple-50 text-purple-700 border-purple-200",
        gradient: "from-purple-500 to-indigo-600",
        trail: "#F3E8FF",
        color: "#8B5CF6",
        desc: "Ketik-hapus-ketik-hapus.. Anggota grup sangat hati-hati dan cemas sebelum mengirim pesan.",
        emoji: "🧠🫣"
      };
    } else if (cleaned.includes("supportive")) {
      return {
        bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
        gradient: "from-emerald-400 to-teal-600",
        trail: "#D1FAE5",
        color: "#10B981",
        desc: "Saling dukung, apresiatif, penuh dengan ucapan penyemangat dan emoticon hangat.",
        emoji: "💖🤝"
      };
    } else if (cleaned.includes("chaotic")) {
      return {
        bg: "bg-amber-50 text-amber-700 border-amber-200",
        gradient: "from-amber-400 to-orange-500",
        trail: "#FEF3C7",
        color: "#F59E0B",
        desc: "Topik loncat-loncat liar, penuh meme absurd, stiker random, dan humor tidak tertebak.",
        emoji: "🤪🌪️"
      };
    } else if (cleaned.includes("dead") || cleaned.includes("mati") || cleaned.includes("senyap")) {
      return {
        bg: "bg-slate-100 text-slate-700 border-slate-300",
        gradient: "from-slate-400 to-slate-600",
        trail: "#E2E8F0",
        color: "#64748B",
        desc: "Sunyi senyap layaknya kota mati. Hati-hati, grup ini butuh bantuan resusitasi darurat!",
        emoji: "🪦🏜️"
      };
    } else { // Wholesome (default)
      return {
        bg: "bg-cyan-50 text-cyan-700 border-cyan-200",
        gradient: "from-cyan-400 to-teal-500",
        trail: "#CFFAFE",
        color: "#06B6D4",
        desc: "Kondisi sehat sempurna. Obrolan mengalir seimbang, menyenangkan, dan tulus tanpa drama.",
        emoji: "✨😇"
      };
    }
  };

  const config = getVibeConfig(label);
  const radius = 80;
  const strokeWidth = 14;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  return (
    <div id="vibe-meter-component" className="flex flex-col items-center bg-white rounded-3xl p-6 shadow-xs border border-gray-100/80 transition-all duration-300 hover:shadow-md">
      <h3 className="font-display font-bold text-lg text-gray-800 self-start mb-4">
        📊 Vibe Meter
      </h3>

      <div className="relative flex items-center justify-center my-4">
        {/* SVG Circle Graph */}
        <svg
          height={radius * 2}
          width={radius * 2}
          className="transform -rotate-90 filter drop-shadow-sm"
        >
          {/* Track Circle */}
          <circle
            stroke={config.trail}
            fill="transparent"
            strokeWidth={strokeWidth}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          {/* Animated Progress Circle */}
          <motion.circle
            stroke={`url(#vibeGradient-${label})`}
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference + " " + circumference}
            style={{ strokeDashoffset }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
          {/* Gradient Definitions */}
          <defs>
            <linearGradient id={`vibeGradient-${label}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" className="stop-color" style={{ stopColor: config.color }} />
              <stop offset="100%" style={{ stopColor: "#00D4AA" }} />
            </linearGradient>
          </defs>
        </svg>

        {/* Absolute Centered Score Text */}
        <div className="absolute text-center">
          <span className="font-display text-4xl font-extrabold text-slate-800 font-mono tracking-tight">
            {animatedScore}
          </span>
          <span className="text-sm font-semibold text-slate-400 block -mt-1">/ 100</span>
        </div>
      </div>

      <div className="text-center mt-3 w-full">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border mb-3 font-display font-bold text-sm tracking-wide shadow-2xs shadow-blue-100/20 bg-linear-to-r from-cyan-50 to-teal-50 border-cyan-100 uppercase">
          <span className="text-base">{config.emoji}</span>
          <span className="tracking-widest">{label}</span>
        </div>
        <p className="text-sm text-gray-600 px-2 leading-relaxed">
          {config.desc}
        </p>
      </div>
    </div>
  );
}
