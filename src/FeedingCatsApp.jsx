
import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

export default function FeedingCatsApp() {
  const [level, setLevel] = useState(1);
  const [cats, setCats] = useState(() => makeCats(3, 1));
  const [pool, setPool] = useState(() => makeFishPool(7, 1));
  const [selected, setSelected] = useState([]);
  const [message, setMessage] = useState("Vali kalad ja toida kass.");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);

  useEffect(() => {
    setCats(makeCats(3 + Math.floor(level / 2), level));
    setPool(makeFishPool(7 + Math.floor(level / 2), level));
    setSelected([]);
    setMessage("Uus voor! Aita kassid täis kõhuni.");
    setHintUsed(false);
  }, [level]);

  function resetAll() {
    setLevel(1);
    setScore(0);
    setStreak(0);
    setCats(makeCats(3, 1));
    setPool(makeFishPool(7, 1));
    setSelected([]);
    setMessage("Vali kalad ja toida kass.");
    setHintUsed(false);
  }

  function toggleFish(idx) {
    setSelected(sel => sel.includes(idx) ? sel.filter(i => i !== idx) : [...sel, idx]);
  }

  function feed(catIdx) {
    const target = cats[catIdx].need;
    const sum = selected.reduce((a, i) => a + pool[i], 0);
    if (cats[catIdx].fed) {
      setMessage("See kass on juba täis!");
      return;
    }
    if (sum === target) {
      const newCats = cats.map((c, i) => (i === catIdx ? { ...c, fed: true } : c));
      setCats(newCats);
      setSelected([]);
      setMessage("Õige! Kass on õnnelik. 😺");
      setScore(s => s + Math.max(10, 30 - level * 2));
      setStreak(st => st + 1);
      if (newCats.every(c => c.fed)) setTimeout(() => setLevel(l => l + 1), 800);
    } else {
      setMessage(sum > target ? "Liiga toitev! Proovi väiksemaid kalu." : "Veel vähe. Lisa veel kalu.");
      setStreak(0);
      setScore(s => Math.max(0, s - 5));
    }
  }

  const selectedSum = useMemo(() => selected.reduce((a, i) => a + pool[i], 0), [selected, pool]);

  function useHint() {
    if (hintUsed) return;
    const target = cats.find(c => !c.fed)?.need ?? null;
    if (target === null) return;
    const combo = findSubsetSum(pool, target);
    if (combo) setMessage(`Näpunäide — üks võimalik kombinatsioon: ${combo.map(i => pool[i]).join(" + ")}`);
    else setMessage("Pole lihtsat kombinatsiooni — kasuta rohkem katseid.");
    setHintUsed(true);
    setScore(s => Math.max(0, s - 8));
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-rose-50 p-6 text-slate-800">
      <div className="mx-auto max-w-4xl">
        <header className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-extrabold">Kasside Söötmine 🐱 — Prototüüp</h1>
          <div className="space-x-3 flex items-center">
            <div className="text-sm text-slate-600">Tase <b>{level}</b></div>
            <div className="text-sm text-slate-600">Skoor <b>{score}</b></div>
            <button onClick={resetAll} className="px-3 py-1 border rounded-full text-sm">Alusta uuesti</button>
          </div>
        </header>
        {/* Peamine mänguala ja ülejäänud UI siia */}
      </div>
    </div>
  );
}

// Utility functions
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function makeCats(k, level) {
  return Array.from({ length: k }, () => {
    const base = randInt(4, 10);
    const need = Math.max(3, Math.round(base + level * 1.5 - Math.floor(Math.random() * 2)));
    return { need, fed: false, hint: "Lihtne mahlane" };
  });
}
function makeFishPool(k, level) {
  const pool = [];
  for (let i = 0; i < k; i++) pool.push(Math.max(1, randInt(1, 6) + Math.floor(level/2)));
  return pool.sort(() => Math.random() - 0.5);
}
function findSubsetSum(arr, target) {
  const n = arr.length;
  const stack = [{ idx: 0, sum: 0, path: [] }];
  const visited = new Set();
  while (stack.length) {
    const { idx, sum, path } = stack.pop();
    const key = `${idx}|${sum}`;
    if (visited.has(key)) continue;
    visited.add(key);
    if (sum === target) return path;
    if (idx >= n || sum > target+20) continue;
    stack.push({ idx: idx+1, sum, path: [...path] });
    stack.push({ idx: idx+1, sum: sum+arr[idx], path: [...path, idx] });
  }
  return null;
}
