import React, { useState } from "react";
import { Check } from "lucide-react";

interface RecipePillsProps {
  recipes: string[];
}

export default function RecipePills({ recipes }: RecipePillsProps) {
  const [completedRecipes, setCompletedRecipes] = useState<Record<number, boolean>>({});

  const toggleRecipe = (index: number) => {
    setCompletedRecipes(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  // Fun category tags based on index
  const getRecipeCategory = (idx: number) => {
    switch (idx % 3) {
      case 0:
        return {
          title: "🎲 ICEBREAKER",
          color: "bg-teal-50 border-teal-200/60 text-teal-700",
          dot: "bg-teal-500"
        };
      case 1:
        return {
          title: "💬 PEMICU OBROLAN",
          color: "bg-blue-50 border-blue-200/60 text-blue-700",
          dot: "bg-blue-500"
        };
      default:
        return {
          title: "💡 TIPS HANGAT",
          color: "bg-rose-50 border-rose-200/60 text-rose-700",
          dot: "bg-rose-500"
        };
    }
  };

  return (
    <div id="resep-grup-component" className="bg-white rounded-3xl p-6 shadow-xs border border-gray-100/80 transition-all duration-300 hover:shadow-md">
      <h3 className="font-display font-bold text-lg text-gray-800 flex items-center gap-2 mb-4">
        💊 Resep Grup (Action Recipes)
      </h3>

      <div className="space-y-4">
        {recipes && recipes.length > 0 ? (
          recipes.map((recipe, index) => {
            const cat = getRecipeCategory(index);
            const isDone = !!completedRecipes[index];

            return (
              <div
                key={index}
                onClick={() => toggleRecipe(index)}
                className={`group cursor-pointer select-none p-4 rounded-2xl border transition-all duration-300 flex items-start gap-3.5 ${
                  isDone
                    ? "bg-slate-50/70 border-slate-200/40 opacity-70"
                    : "bg-white border-slate-100 hover:border-slate-200 hover:shadow-xs"
                }`}
              >
                {/* Circular completed checker */}
                <div
                  className={`w-5.5 h-5.5 rounded-full mt-0.5 flex items-center justify-center border transition-all duration-200 shrink-0 ${
                    isDone
                      ? "bg-emerald-500 border-emerald-500 text-white"
                      : "bg-white border-slate-200 group-hover:border-slate-400"
                  }`}
                >
                  {isDone && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
                </div>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className={`text-[9px] font-mono font-extrabold tracking-wider px-2 py-0.5 rounded-sm border ${cat.color}`}>
                      {cat.title}
                    </span>
                    {!isDone && (
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                    )}
                  </div>
                  <p
                    className={`text-xs sm:text-sm text-slate-700 leading-relaxed font-sans transition-all duration-200 ${
                      isDone ? "line-through text-slate-400" : "text-slate-700"
                    }`}
                  >
                    {recipe}
                  </p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-6 text-xs text-gray-400 italic">
            Belum ada resep khusus untuk grup ini.
          </div>
        )}
      </div>
    </div>
  );
}
