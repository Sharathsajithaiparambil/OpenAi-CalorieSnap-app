"use client";

import {
  Flame,
  Beef,
  Wheat,
  Droplets,
  Leaf,
  Lightbulb,
  UtensilsCrossed,
  ChevronDown,
  ChevronUp,
  BadgeCheck,
  AlertCircle,
  Info,
} from "lucide-react";
import { useState } from "react";

export interface NutritionData {
  name: string;
  summary: string;
  calories: number;
  confidence: "high" | "medium" | "low";
  servingSize: string;
  macros: {
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
  ingredients: { name: string; calories: number; amount: string }[];
  healthTips: string[];
  mealCategory: string;
}

const confidenceConfig = {
  high: {
    icon: BadgeCheck,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    border: "border-emerald-200 dark:border-emerald-800",
    label: "High confidence",
  },
  medium: {
    icon: Info,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-800",
    label: "Medium confidence",
  },
  low: {
    icon: AlertCircle,
    color: "text-red-600 dark:text-red-400",
    bg: "bg-red-50 dark:bg-red-950/30",
    border: "border-red-200 dark:border-red-800",
    label: "Low confidence",
  },
};

const categoryColors: Record<string, string> = {
  breakfast: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  lunch: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  dinner: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  snack: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  dessert: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
  beverage: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400",
};

function MacroCard({
  icon: Icon,
  label,
  value,
  unit,
  color,
  percentage,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  unit: string;
  color: string;
  percentage: number;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className={`h-4 w-4 ${color}`} />
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {label}
          </span>
        </div>
        <span className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
          {value}
          <span className="text-xs font-normal text-zinc-400">{unit}</span>
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color.replace("text-", "bg-")}`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
    </div>
  );
}

export default function NutritionResults({ data }: { data: NutritionData }) {
  const [showIngredients, setShowIngredients] = useState(false);
  const conf = confidenceConfig[data.confidence];
  const ConfIcon = conf.icon;

  const totalMacroGrams =
    data.macros.protein + data.macros.carbs + data.macros.fat + data.macros.fiber;

  return (
    <div className="space-y-4">
      {/* Food name & badges */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {data.name}
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {data.summary}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${conf.bg} ${conf.border} ${conf.color}`}
            >
              <ConfIcon className="h-3.5 w-3.5" />
              {conf.label}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium capitalize ${categoryColors[data.mealCategory] ?? "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"}`}
            >
              <UtensilsCrossed className="h-3.5 w-3.5" />
              {data.mealCategory}
            </span>
          </div>
        </div>

        {/* Calorie hero */}
        <div className="mt-6 flex items-end gap-3 rounded-xl bg-gradient-to-r from-orange-50 to-red-50 p-5 dark:from-orange-950/20 dark:to-red-950/20">
          <Flame className="h-8 w-8 text-orange-500" />
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-orange-600/70 dark:text-orange-400/70">
              Total Calories
            </p>
            <p className="text-4xl font-extrabold text-orange-600 dark:text-orange-400">
              {data.calories}
              <span className="ml-1 text-base font-normal text-orange-400 dark:text-orange-500">
                kcal
              </span>
            </p>
          </div>
          <p className="ml-auto text-sm text-zinc-500 dark:text-zinc-400">
            {data.servingSize}
          </p>
        </div>
      </div>

      {/* Macros */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MacroCard
          icon={Beef}
          label="Protein"
          value={data.macros.protein}
          unit="g"
          color="text-red-500"
          percentage={totalMacroGrams ? (data.macros.protein / totalMacroGrams) * 100 : 0}
        />
        <MacroCard
          icon={Wheat}
          label="Carbs"
          value={data.macros.carbs}
          unit="g"
          color="text-amber-500"
          percentage={totalMacroGrams ? (data.macros.carbs / totalMacroGrams) * 100 : 0}
        />
        <MacroCard
          icon={Droplets}
          label="Fat"
          value={data.macros.fat}
          unit="g"
          color="text-blue-500"
          percentage={totalMacroGrams ? (data.macros.fat / totalMacroGrams) * 100 : 0}
        />
        <MacroCard
          icon={Leaf}
          label="Fiber"
          value={data.macros.fiber}
          unit="g"
          color="text-emerald-500"
          percentage={totalMacroGrams ? (data.macros.fiber / totalMacroGrams) * 100 : 0}
        />
      </div>

      {/* Ingredients */}
      <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <button
          onClick={() => setShowIngredients(!showIngredients)}
          className="flex w-full items-center justify-between px-6 py-4 text-left"
        >
          <span className="font-semibold text-zinc-900 dark:text-zinc-50">
            Ingredients ({data.ingredients.length})
          </span>
          {showIngredients ? (
            <ChevronUp className="h-5 w-5 text-zinc-400" />
          ) : (
            <ChevronDown className="h-5 w-5 text-zinc-400" />
          )}
        </button>
        {showIngredients && (
          <div className="border-t border-zinc-100 dark:border-zinc-800">
            {data.ingredients.map((ing, i) => (
              <div
                key={i}
                className={`flex items-center justify-between px-6 py-3 ${
                  i < data.ingredients.length - 1
                    ? "border-b border-zinc-100 dark:border-zinc-800"
                    : ""
                }`}
              >
                <div>
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {ing.name}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {ing.amount}
                  </p>
                </div>
                <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-600 dark:bg-orange-950/30 dark:text-orange-400">
                  {ing.calories} kcal
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Health Tips */}
      {data.healthTips.length > 0 && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-4 flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">
              Health Tips
            </h3>
          </div>
          <ul className="space-y-2.5">
            {data.healthTips.map((tip, i) => (
              <li key={i} className="flex gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
                  {i + 1}
                </span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
