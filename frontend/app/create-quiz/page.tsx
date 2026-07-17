"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function CreateQuizPage() {
  const router = useRouter();

  const [creatorId, setCreatorId] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Общее");
  const [timeLimit, setTimeLimit] = useState(20);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("quiz_user");
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setCreatorId(user.id);
    } else {
      router.push("/login");
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          category,
          timeLimit,
          creatorId: creatorId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Ошибка при создании квиза");
      }

      // После успешного создания возвращаем на дашборд БЕЗ параметров
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Технологичный фоновый паттерн и неоновые линии */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-15 pointer-events-none"></div>
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>

      {/* Карточка формы со светящимися уголками-прицелами */}
      <div className="max-w-2xl w-full bg-zinc-900/90 border border-zinc-800 p-8 sm:p-10 rounded-xl shadow-2xl relative z-10 before:absolute before:top-0 before:left-0 before:w-4 before:h-4 before:border-t-2 before:border-l-2 before:border-cyan-500 after:absolute after:bottom-0 after:right-0 after:w-4 after:h-4 after:border-b-2 after:border-r-2 after:border-cyan-500">
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="text-zinc-500 hover:text-cyan-400 transition-colors font-mono text-xs uppercase tracking-wider flex items-center gap-2 mb-4"
          >
            <span>[← Вернуться в панель]</span>
          </Link>
          <h1 className="text-2xl font-mono font-bold uppercase tracking-tight text-zinc-100">
            Создать новый квиз<span className="text-cyan-400">_</span>
          </h1>
          <p className="text-zinc-500 font-mono text-xs uppercase tracking-wider mt-1">
            Конфигурация базовых параметров новой игровой сессии
          </p>
        </div>

        {/* Блок ошибок в терминальном стиле */}
        {error && (
          <div className="mb-6 bg-red-950/30 border border-red-500/30 text-red-400 font-mono text-xs p-4 rounded-lg text-center flex items-center justify-center gap-2">
            <span>[Ошибка инициализации]:</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-left text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-2">
              // Название квиза <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              className="w-full px-4 py-3 border border-zinc-700 rounded-lg bg-zinc-950 placeholder-zinc-800 text-zinc-100 font-mono text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
              placeholder="Например: Тест на знание JavaScript"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-left text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-2">
              // Описание конфигурации (необязательно)
            </label>
            <textarea
              rows={3}
              className="w-full px-4 py-3 border border-zinc-700 rounded-lg bg-zinc-950 placeholder-zinc-800 text-zinc-100 font-mono text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all resize-none"
              placeholder="Кратко расскажите, о чем будут вопросы..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-left text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-2">
                // Категория данных
              </label>
              <div className="relative">
                <select
                  className="w-full px-4 py-3 border border-zinc-700 rounded-lg bg-zinc-950 text-zinc-100 font-mono text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all appearance-none cursor-pointer"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="Общее" className="bg-zinc-900">
                    Общее
                  </option>
                  <option value="IT и Программирование" className="bg-zinc-900">
                    IT и Программирование
                  </option>
                  <option value="Кино и Искусство" className="bg-zinc-900">
                    Кино и Искусство
                  </option>
                  <option value="Наука" className="bg-zinc-900">
                    Наука
                  </option>
                  <option value="Игры" className="bg-zinc-900">
                    Игры
                  </option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-zinc-500 font-mono text-xs">
                  ▼
                </div>
              </div>
            </div>

            <div>
              <label className="block text-left text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-2">
                // Время таймера на вопрос (сек)
              </label>
              <input
                type="number"
                min="5"
                max="120"
                required
                className="w-full px-4 py-3 border border-zinc-700 rounded-lg bg-zinc-950 text-cyan-400 font-mono text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                value={timeLimit}
                onChange={(e) => setTimeLimit(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-cyan-500 text-zinc-950 font-mono font-bold tracking-wider rounded-lg hover:bg-cyan-400 transition-all shadow-[0_0_20px_rgba(6,182,212,0.2)] hover:shadow-[0_0_25px_rgba(6,182,212,0.45)] active:translate-y-0.5 text-base uppercase disabled:opacity-50"
            >
              {loading ? "Развертывание модулей..." : "Инициализировать квиз ➔"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
