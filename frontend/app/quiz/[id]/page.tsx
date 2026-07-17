"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

export default function QuizManagePage() {
  const params = useParams();
  const quizId = params.id as string;

  const [text, setText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [type, setType] = useState("SINGLE");
  const [options, setOptions] = useState(["", "", "", ""]);
  // Храним состояние галочек (правильный ответ или нет)
  const [correctFlags, setCorrectFlags] = useState([
    false,
    false,
    false,
    false,
  ]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const [questions, setQuestions] = useState<any[]>([]);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);

  const fetchQuestions = async () => {
    try {
      const res = await fetch(`/api/questions?quizId=${quizId}`);
      if (res.ok) {
        const data = await res.json();
        setQuestions(data.questions);
      }
    } catch (error) {
      console.error("Ошибка загрузки вопросов:", error);
    } finally {
      setIsLoadingQuestions(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [quizId]);

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const toggleCorrect = (index: number) => {
    if (type === "SINGLE") {
      // Если тип "Один ответ", сбрасываем остальные галочки
      const newFlags = [false, false, false, false];
      newFlags[index] = true;
      setCorrectFlags(newFlags);
    } else {
      // Если "Несколько ответов", просто переключаем текущую
      const newFlags = [...correctFlags];
      newFlags[index] = !newFlags[index];
      setCorrectFlags(newFlags);
    }
  };

  // Меняем тип вопроса и сбрасываем галочки, чтобы не было путаницы
  const handleTypeChange = (newType: string) => {
    setType(newType);
    setCorrectFlags([false, false, false, false]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setIsError(false);

    // Собираем только непустые варианты и соответствующие им правильные ответы
    const validOptions: string[] = [];
    const finalCorrectAnswers: string[] = [];

    options.forEach((opt, idx) => {
      if (opt.trim() !== "") {
        validOptions.push(opt.trim());
        if (correctFlags[idx]) {
          finalCorrectAnswers.push(opt.trim());
        }
      }
    });

    if (validOptions.length < 2) {
      setIsError(true);
      setMessage("Добавьте минимум 2 варианта ответа!");
      setLoading(false);
      return;
    }

    if (finalCorrectAnswers.length === 0) {
      setIsError(true);
      setMessage("Отметьте хотя бы один правильный ответ чекбоксом!");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          imageUrl: imageUrl.trim() !== "" ? imageUrl : null,
          type,
          options: validOptions,
          correctAnswers: finalCorrectAnswers, // Отправляем массив!
          quizId,
        }),
      });

      const data = await res.json();

      if (!res.ok)
        throw new Error(data.message || "Ошибка при добавлении вопроса");

      setIsError(false);
      setMessage("Модуль вопроса успешно интегрирован в базу данных.");

      // Очищаем форму
      setText("");
      setImageUrl("");
      setOptions(["", "", "", ""]);
      setCorrectFlags([false, false, false, false]);
      fetchQuestions();
    } catch (err: any) {
      setIsError(true);
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center py-12 px-4 relative overflow-hidden font-sans">
      {/* Технологичный фоновый паттерн */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-15 pointer-events-none"></div>
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>

      <div className="max-w-3xl w-full relative z-10">
        <Link
          href="/dashboard"
          className="text-zinc-500 hover:text-cyan-400 transition-colors font-mono text-xs uppercase tracking-wider flex items-center gap-2 mb-8 inline-block"
        >
          <span>[← Вернуться в дашборд]</span>
        </Link>

        {/* Форма добавления вопроса */}
        <div className="bg-zinc-900/90 border border-zinc-800 p-8 rounded-xl shadow-2xl relative mb-12 before:absolute before:top-0 before:left-0 before:w-4 before:h-4 before:border-t-2 before:border-l-2 before:border-cyan-500 after:absolute after:bottom-0 after:right-0 after:w-4 after:h-4 after:border-b-2 after:border-r-2 after:border-cyan-500">
          <div className="mb-8">
            <span className="font-mono text-[10px] uppercase tracking-widest text-cyan-500 mb-1">
              // CONFIG_EDITOR
            </span>
            <h1 className="text-2xl font-mono font-bold uppercase tracking-tight text-zinc-100">
              Добавить вопрос в стек<span className="text-cyan-400">_</span>
            </h1>
            <p className="text-zinc-500 font-mono text-xs uppercase tracking-wider mt-1">
              Выберите архитектуру ответа, привяжите медиа-токен и укажите
              валидные ключи.
            </p>
          </div>

          {/* Информационные баннеры */}
          {message && (
            <div
              className={`mb-6 p-3 rounded-lg font-mono text-xs text-center border ${
                isError
                  ? "bg-red-950/30 text-red-400 border-red-500/30"
                  : "bg-emerald-950/30 text-emerald-400 border-emerald-500/30"
              }`}
            >
              <span>{isError ? "[Сбой конфигурации]: " : "[Успешно]: "}</span>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-left text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-2">
                  // Алгоритм проверки
                </label>
                <div className="relative">
                  <select
                    className="w-full px-4 py-3 border border-zinc-700 rounded-lg bg-zinc-950 text-zinc-100 font-mono text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all appearance-none cursor-pointer"
                    value={type}
                    onChange={(e) => handleTypeChange(e.target.value)}
                  >
                    <option value="SINGLE" className="bg-zinc-900">
                      Один правильный ответ
                    </option>
                    <option value="MULTIPLE" className="bg-zinc-900">
                      Несколько правильных
                    </option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-zinc-500 font-mono text-xs">
                    ▼
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-left text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-2">
                  // URL-медиаресурс (опционально)
                </label>
                <input
                  type="url"
                  className="w-full px-4 py-3 border border-zinc-700 rounded-lg bg-zinc-950 placeholder-zinc-800 text-zinc-100 font-mono text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                  placeholder="https://example.com/image.jpg"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-left text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-2">
                // Тело исходного вопроса{" "}
                <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={3}
                className="w-full px-4 py-3 border border-zinc-700 rounded-lg bg-zinc-950 placeholder-zinc-800 text-zinc-100 font-mono text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all resize-none"
                placeholder="Что такое замыкание в JavaScript?"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>

            <div className="space-y-4">
              <label className="block text-left text-[11px] font-mono uppercase tracking-widest text-zinc-400">
                // Варианты ответов [Активируйте маркеры для верных]
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => toggleCorrect(idx)}
                      className={`shrink-0 w-10 h-10 rounded border font-mono text-sm font-bold flex items-center justify-center transition-all duration-150 ${
                        correctFlags[idx]
                          ? "bg-emerald-500 border-emerald-500 text-zinc-950 shadow-[0_0_10px_rgba(16,185,129,0.25)]"
                          : "bg-zinc-950 border-zinc-700 text-transparent hover:border-cyan-500"
                      }`}
                    >
                      [✓]
                    </button>
                    <input
                      type="text"
                      required={idx < 2}
                      className="w-full px-4 py-2.5 border border-zinc-700 rounded-lg bg-zinc-950 placeholder-zinc-800 text-zinc-100 font-mono text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                      placeholder={`Вариант структуры #${idx + 1}`}
                      value={opt}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-cyan-500 text-zinc-950 font-mono font-bold tracking-wider rounded-lg hover:bg-cyan-400 transition-all shadow-[0_0_20px_rgba(6,182,212,0.2)] hover:shadow-[0_0_25px_rgba(6,182,212,0.45)] active:translate-y-0.5 text-base uppercase disabled:opacity-50"
              >
                {loading
                  ? "Компиляция вопроса..."
                  : "Записать в репозиторий квиза ➔"}
              </button>
            </div>
          </form>
        </div>

        {/* Список добавленных вопросов */}
        <div>
          <div className="flex items-center space-x-3 mb-6 border-b border-zinc-800 pb-4">
            <span className="text-cyan-500 font-mono text-sm">#</span>
            <h2 className="text-xl font-mono font-bold uppercase tracking-tight flex items-center gap-3">
              Индекс структуры квиза
              <span className="bg-zinc-900 border border-zinc-800 text-cyan-400 text-xs py-1 px-3 rounded-md font-mono">
                {questions.length}
              </span>
            </h2>
          </div>

          {isLoadingQuestions ? (
            <div className="text-center py-10 font-mono text-xs text-zinc-500 animate-pulse">
              [Сканирование структуры вопросов...]
            </div>
          ) : questions.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-zinc-800 rounded-lg bg-zinc-900/40 font-mono text-xs uppercase text-zinc-600">
              Стек вопросов пуст. Инициализируйте первый элемент выше.
            </div>
          ) : (
            <div className="space-y-4">
              {questions.map((q, index) => (
                <div
                  key={q.id}
                  className="bg-zinc-900 border border-zinc-800 p-6 rounded-lg hover:border-zinc-700 transition-all duration-200 relative overflow-hidden"
                >
                  <div className="flex gap-4 items-start mb-4">
                    <div className="bg-cyan-950/40 border border-cyan-500/30 text-cyan-400 w-8 h-8 rounded flex items-center justify-center font-mono font-bold text-sm shrink-0 shadow-[2px_2px_0px_rgba(6,182,212,0.1)]">
                      {index + 1}
                    </div>
                    <div className="flex-grow">
                      <h3 className="text-base font-mono font-bold text-zinc-200 leading-tight mb-2 uppercase tracking-tight">
                        {q.text}
                      </h3>
                      <div className="flex gap-2 font-mono text-[9px] font-bold uppercase tracking-wider">
                        <span className="bg-zinc-950 border border-zinc-800 px-2 py-0.5 rounded text-zinc-400">
                          {q.type === "SINGLE"
                            ? "Режим: Один ответ"
                            : "Режим: Мульти-выбор"}
                        </span>
                        {q.imageUrl && (
                          <span className="bg-cyan-950/20 border border-cyan-500/20 px-2 py-0.5 rounded text-cyan-400">
                            Медиа-токен активен
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {q.imageUrl && (
                    <div className="mb-4 pl-12">
                      <img
                        src={q.imageUrl}
                        alt="Question token"
                        className="max-h-32 rounded border border-zinc-800 bg-zinc-950 p-1"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-12">
                    {q.options.map((opt: string, i: number) => {
                      const isCorrect =
                        q.correctAnswers && q.correctAnswers.includes(opt);
                      return (
                        <div
                          key={i}
                          className={`px-4 py-2 rounded border font-mono text-xs transition-all ${
                            isCorrect
                              ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-400 font-bold"
                              : "bg-zinc-950/60 border-zinc-800 text-zinc-500"
                          }`}
                        >
                          {opt}
                          {isCorrect && (
                            <span className="ml-2 text-emerald-400">[✓]</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
