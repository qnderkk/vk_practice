"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Что-то пошло не так");
      }

      // Если всё успешно, перенаправляем на страницу логина
      router.push("/login");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Технологичный фоновый паттерн и неоновые линии */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20"></div>
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>

      {/* Карточка формы со светящимися уголками-прицелами */}
      <div className="max-w-md w-full bg-zinc-900/90 border border-zinc-800 p-8 rounded-xl shadow-2xl relative z-10 before:absolute before:top-0 before:left-0 before:w-4 before:h-4 before:border-t-2 before:border-l-2 before:border-cyan-500 after:absolute after:bottom-0 after:right-0 after:w-4 after:h-4 after:border-b-2 after:border-r-2 after:border-cyan-500">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-mono font-bold tracking-tight uppercase text-zinc-100">
            Создать аккаунт<span className="text-cyan-400">_</span>
          </h2>
          <p className="mt-2 text-xs font-mono uppercase tracking-wider text-zinc-500">
            Или{" "}
            <Link
              href="/login"
              className="font-bold text-cyan-400 hover:text-cyan-300 transition-colors duration-200 underline decoration-cyan-500/30"
            >
              войдите в существующий
            </Link>
          </p>
        </div>

        {/* Стилизованный блок ошибки */}
        {error && (
          <div className="mb-6 bg-red-950/30 border border-red-500/30 text-red-400 font-mono text-xs p-3 rounded-lg text-center flex items-center justify-center gap-2">
            <span>[Ошибка]:</span> {error}
          </div>
        )}

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-left text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-2">
                // Ваше имя
              </label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 border border-zinc-700 rounded-lg bg-zinc-950 placeholder-zinc-800 text-zinc-100 font-mono text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                placeholder="Иван Иванов"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-left text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-2">
                // Email адрес
              </label>
              <input
                type="email"
                required
                className="w-full px-4 py-3 border border-zinc-700 rounded-lg bg-zinc-950 placeholder-zinc-800 text-zinc-100 font-mono text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-left text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-2">
                // Пароль
              </label>
              <input
                type="password"
                required
                className="w-full px-4 py-3 border border-zinc-700 rounded-lg bg-zinc-950 placeholder-zinc-800 text-zinc-100 font-mono text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-cyan-500 text-zinc-950 font-mono font-bold tracking-wider rounded-lg hover:bg-cyan-400 transition-all shadow-[0_0_20px_rgba(6,182,212,0.2)] hover:shadow-[0_0_25px_rgba(6,182,212,0.45)] active:translate-y-0.5 text-sm uppercase disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? "Создание аккаунта..." : "Зарегистрироваться ➔"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
