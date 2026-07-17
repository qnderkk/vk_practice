"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function HomePage() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [name, setName] = useState("");

  // Состояние для авторизованного пользователя
  const [authUser, setAuthUser] = useState<{ id: string; name: string } | null>(
    null,
  );

  // Проверяем, авторизован ли пользователь, при загрузке страницы
  useEffect(() => {
    const storedUser = localStorage.getItem("quiz_user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setAuthUser(parsedUser);
      setName(parsedUser.name); // Автоматически подставляем его реальное имя
    }
  }, []);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin) return;

    const finalName = authUser ? authUser.name : name;
    if (!finalName) {
      alert("Пожалуйста, введите ваше имя!");
      return;
    }

    // Перенаправляем игрока в комнату
    router.push(`/room/${pin}?name=${encodeURIComponent(finalName)}`);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Технологичный фоновый паттерн и неоновые линии */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20"></div>
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>

      <div className="max-w-md w-full relative z-10">
        {/* Кнопка перехода в панель управления для организаторов */}
        <div className="flex justify-end mb-6">
          {authUser ? (
            <Link
              href="/dashboard"
              className="px-4 py-1.5 text-xs font-mono tracking-wider uppercase border border-cyan-500/30 text-cyan-400 bg-cyan-950/20 hover:bg-cyan-500 hover:text-zinc-950 rounded-md transition-all duration-300"
            >
              Личный кабинет [👤]
            </Link>
          ) : (
            <Link
              href="/login"
              className="px-4 py-1.5 text-xs font-mono tracking-wider uppercase border border-zinc-800 text-zinc-400 bg-zinc-900/50 hover:border-cyan-500 hover:text-cyan-400 rounded-md transition-all duration-300"
            >
              Вход для ведущих
            </Link>
          )}
        </div>

        {/* Логотип в стиле хай-тек терминала */}
        <div className="text-center mb-10">
          <div className="inline-block px-5 py-2 border-2 border-cyan-500 font-mono font-black text-3xl tracking-widest text-cyan-400 bg-zinc-900 shadow-[4px_4px_0px_0px_rgba(6,182,212,0.3)] mx-auto mb-4">
            QUIZ
          </div>
          <p className="text-zinc-500 font-mono text-xs uppercase tracking-widest mt-1">
            Синхронные викторины в реальном времени
          </p>
        </div>

        {/* Форма подключения */}
        <div className="bg-zinc-900/90 border border-zinc-800 p-8 rounded-xl shadow-2xl relative before:absolute before:top-0 before:left-0 before:w-4 before:h-4 before:border-t-2 before:border-l-2 before:border-cyan-500 after:absolute after:bottom-0 after:right-0 after:w-4 after:h-4 after:border-b-2 after:border-r-2 after:border-cyan-500">
          {authUser && (
            <div className="mb-6 bg-cyan-950/30 border border-cyan-500/20 p-3 rounded-lg text-xs font-mono text-cyan-300 flex items-center justify-between">
              <span>
                Авторизован:{" "}
                <strong className="text-white">{authUser.name}</strong>
              </span>
              <span className="text-[10px] text-zinc-500 uppercase">
                История активна
              </span>
            </div>
          )}

          <form onSubmit={handleJoin} className="space-y-6">
            <div>
              <label className="block text-left text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-2">
                // Введите PIN-код игры
              </label>
              <input
                type="text"
                required
                maxLength={4}
                className="w-full text-center text-4xl font-mono font-bold tracking-[0.3em] px-4 py-3 border-2 border-zinc-700 rounded-lg bg-zinc-950 text-cyan-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all placeholder:text-zinc-800"
                placeholder="0000"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
              />
            </div>

            {/* Скрываем ввод имени, если пользователь уже авторизован */}
            {!authUser && (
              <div className="animate-fade-in-up">
                <label className="block text-left text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-2">
                  // Ваше имя на сервере
                </label>
                <input
                  type="text"
                  required={!authUser}
                  className="w-full px-4 py-3 border border-zinc-700 rounded-lg bg-zinc-950 placeholder-zinc-700 text-zinc-100 font-mono text-center focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                  placeholder="Например: Георгий"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full py-4 bg-cyan-500 text-zinc-950 font-mono font-bold tracking-wider rounded-lg hover:bg-cyan-400 transition-all shadow-[0_0_20px_rgba(6,182,212,0.2)] hover:shadow-[0_0_25px_rgba(6,182,212,0.45)] active:translate-y-0.5 text-base uppercase"
            >
              Подключиться ➔
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
