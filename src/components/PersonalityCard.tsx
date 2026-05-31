import React, { useState } from "react";
import { motion } from "motion/react";
import { Member } from "../types";

interface PersonalityCardItemProps {
  member: Member;
  index: number;
}

function PersonalityCardItem({ member, index }: PersonalityCardItemProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  // Derive initial letter
  const initial = member.name.charAt(0).toUpperCase();

  // Color combinations for avatars based on index
  const avatarColors = [
    "from-cyan-400 to-blue-500 text-white",
    "from-indigo-400 to-purple-500 text-white",
    "from-teal-400 to-emerald-500 text-white",
    "from-amber-400 to-orange-500 text-white",
    "from-pink-400 to-rose-500 text-white",
    "from-violet-400 to-fuchsia-500 text-white"
  ];
  const colorClass = avatarColors[index % avatarColors.length];

  return (
    <div 
      className="relative w-full h-48 cursor-pointer group [perspective:1000px]"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <motion.div
        className="w-full h-full relative transition-all duration-500 [transform-style:preserve-3d]"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
      >
        {/* FRONT SIDE (Anonymized & Mysterious) */}
        <div className="absolute w-full h-full p-5 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-xs flex flex-col items-center justify-center [backface-visibility:hidden]">
          <div className={`w-14 h-14 rounded-full bg-linear-to-br ${colorClass} flex items-center justify-center font-display font-bold text-lg shadow-sm border border-white/40 mb-3`}>
            {initial}
          </div>
          <h4 className="font-display font-extrabold text-slate-800 text-center text-sm tracking-wide">
            {member.name}
          </h4>
          <span className="text-xs text-cyan-600 font-semibold mt-2 px-3 py-1 bg-cyan-50 border border-cyan-100 rounded-full animate-pulse">
            👆 Reveal Peran
          </span>
        </div>

        {/* BACK SIDE (Revealed Trope) */}
        <div className="absolute w-full h-full p-5 rounded-2xl bg-white border border-teal-200/40 shadow-xs flex flex-col justify-between [backface-visibility:hidden] [transform:rotateY(180deg)] hover:border-teal-500/30">
          <div>
            <div className="flex items-center gap-2.5 mb-2.5">
              <div className={`w-8 h-8 rounded-full bg-linear-to-br ${colorClass} flex items-center justify-center font-bold text-xs`}>
                {initial}
              </div>
              <div>
                <span className="text-[10px] text-gray-400 font-bold tracking-widest block uppercase font-mono">
                  {member.name}
                </span>
                <span className="font-display font-extrabold text-sm text-slate-800 tracking-tight block -mt-0.5">
                  {member.role}
                </span>
              </div>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed overflow-y-auto max-h-[75px] no-scrollbar">
              {member.description}
            </p>
          </div>
          <span className="text-[9px] text-teal-600 font-bold self-end bg-teal-50 border border-teal-100/60 px-2 py-0.5 rounded-sm">
            Tersimpan Aman
          </span>
        </div>
      </motion.div>
    </div>
  );
}

interface PersonalityMapProps {
  members: Member[];
}

export default function PersonalityMap({ members }: PersonalityMapProps) {
  return (
    <div className="bg-white rounded-3xl p-6 shadow-xs border border-gray-100/80 transition-all duration-300 hover:shadow-md">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
        <div>
          <h3 className="font-display font-bold text-lg text-gray-800 flex items-center gap-2">
            🎭 Personality Map
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Kepribadian tersembunyi anggota grup. Klik kartu untuk melihat perannya!
          </p>
        </div>
        <span className="self-start sm:self-center text-[10px] uppercase font-mono tracking-widest font-extrabold bg-blue-50 border border-blue-100/80 text-blue-600 px-2.5 py-1 rounded-full">
          {members.length} Anggota Mapped
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {members.map((member, idx) => (
          <div key={idx} className="w-full">
            <PersonalityCardItem member={member} index={idx} />
          </div>
        ))}
      </div>
    </div>
  );
}
