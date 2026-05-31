import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

interface TensionDetectorProps {
  level: number;
  topics: string[];
}

export default function TensionDetector({ level, topics }: TensionDetectorProps) {
  const [animatedLevel, setAnimatedLevel] = useState(0);

  useEffect(() => {
    setAnimatedLevel(0);
    const timer = setTimeout(() => {
      setAnimatedLevel(level);
    }, 200);
    return () => clearTimeout(timer);
  }, [level]);

  // Determine tension text and status
  const getTensionStatus = (val: number) => {
    if (val <= 25) {
      return {
        label: "Adem Ayem ❄️",
        color: "text-sky-600 bg-sky-50 border-sky-100",
        barColor: "from-sky-400 to-sky-500",
        message: "Grup sangat damai. Hampir tidak ada drama terdeteksi!"
      };
    } else if (val <= 50) {
      return {
        label: "Hangat Kuku 🌤️",
        color: "text-teal-600 bg-teal-50 border-teal-100",
        barColor: "from-teal-400 to-cyan-500",
        message: "Aman terkendali, sesekali ada perbedaan pandangan kecil yang wajar."
      };
    } else if (val <= 75) {
      return {
        label: "Mendung Petir ⚡",
        color: "text-amber-600 bg-amber-50 border-amber-100",
        barColor: "from-amber-400 to-orange-500",
        message: "Waspada! Ada ketegangan pasif-agresif terdeteksi di beberapa topik."
      };
    } else {
      return {
        label: "Gunung Meletus 🌋",
        color: "text-red-600 bg-red-50 border-red-100",
        barColor: "from-orange-500 to-red-600",
        message: "Bahaya! Suasana tegang membara. Butuh mediator penengah segera!"
      };
    }
  };

  const status = getTensionStatus(animatedLevel);

  return (
    <div id="tension-detector-component" className="bg-white rounded-3xl p-6 shadow-xs border border-gray-100/80 transition-all duration-300 hover:shadow-md">
      <h3 className="font-display font-bold text-lg text-gray-800 flex items-center gap-2 mb-4">
        🩺 Tension Detector
      </h3>

      {/* Thermometer scale */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-semibold text-gray-600">
            Tingkat Ketegangan
          </span>
          <span className={`text-xs font-bold font-mono px-3 py-1 rounded-full border ${status.color}`}>
            {status.label} ({animatedLevel}%)
          </span>
        </div>

        {/* Outer Heatbar track */}
        <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden relative border border-gray-200/40 p-[2px]">
          {/* Inner animated bar */}
          <motion.div
            className={`h-full rounded-full bg-linear-to-r ${status.barColor}`}
            initial={{ width: "0%" }}
            animate={{ width: `${animatedLevel}%` }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-2 italic">
          {status.message}
        </p>
      </div>

      {/* Friction topics / heat heatmap */}
      <div>
        <h4 className="text-xs font-mono font-extrabold text-slate-400 uppercase tracking-widest mb-3">
          🔥 Topik Berdaya Friction
        </h4>
        
        {topics && topics.length > 0 ? (
          <div className="space-y-3">
            {topics.map((topic, index) => {
              // Custom heat assignment for aesthetic variation
              const topicHeat = Math.max(20, Math.floor(animatedLevel - index * 12));
              const topicStatus = getTensionStatus(topicHeat);
              
              return (
                <div key={index} className="p-3.5 bg-slate-50/50 rounded-2xl border border-slate-100">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs sm:text-sm font-bold text-slate-700 block truncate max-w-[70%]">
                      {topic}
                    </span>
                    <span className="text-[10px] font-mono font-bold text-slate-500">
                      Heat: {topicHeat}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200/60 rounded-full overflow-hidden">
                    <motion.div 
                      className={`h-full bg-linear-to-r ${topicStatus.barColor}`}
                      initial={{ width: "0%" }}
                      animate={{ width: `${topicHeat}%` }}
                      transition={{ duration: 1, delay: index * 0.1 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-4 text-xs text-gray-400 italic">
            Semua topik aman dan bersahabat!
          </div>
        )}
      </div>
    </div>
  );
}
