"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { io, Socket } from "socket.io-client";

let socket: Socket;

function RoomContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const pin = params.pin as string;
  const playerName = searchParams.get("name") || "Аноним";

  const [status, setStatus] = useState("Подключение...");
  const [error, setError] = useState("");

  const [isShowingResult, setIsShowingResult] = useState(false);
  const [correctAnswersFromServer, setCorrectAnswersFromServer] = useState<
    string[]
  >([]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);

  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const [isGameOver, setIsGameOver] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [rank, setRank] = useState(0);

  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    socket = io("http://localhost:3001");
    // Достаем ID пользователя, если он авторизован
    const storedUser = localStorage.getItem("quiz_user");
    const userId = storedUser ? JSON.parse(storedUser).id : undefined;

    // Передаем userId вместе с именем
    socket.emit("join-room", { pin, playerName, userId });

    socket.on("error", (msg) => {
      setError(msg);
      setStatus("Ошибка");
    });
    socket.on("connect", () =>
      setStatus("Вы в игре! Ожидайте трансляцию на главном экране сессии 📺"),
    );

    socket.on("receive-question", (question) => {
      setIsPlaying(true);
      setCurrentQuestion(question);
      setSelectedAnswers([]);
      setIsSubmitted(false);
      setIsShowingResult(false);
      setCorrectAnswersFromServer([]);
      setTimeLeft(question.timeLimit || 20);
    });

    socket.on("show-answer", (correctAnswers) => {
      setCorrectAnswersFromServer(correctAnswers);
      setIsShowingResult(true);
      setTimeLeft(0);
    });

    socket.on("game-over", (leaderboard) => {
      setIsPlaying(false);
      setIsGameOver(true);

      const myIndex = leaderboard.findIndex((p: any) => p.name === playerName);
      if (myIndex !== -1) {
        setRank(myIndex + 1);
        setFinalScore(leaderboard[myIndex].score);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [pin, playerName]);

  // ЛОГИКА КЛИКА ПО ОТВЕТУ
  const handleToggleAnswer = (option: string) => {
    if (isSubmitted) return; // Если уже отправили, блокируем нажатия

    if (currentQuestion.type === "MULTIPLE") {
      // Для MULTIPLE просто добавляем/убираем вариант из массива
      setSelectedAnswers((prev) =>
        prev.includes(option)
          ? prev.filter((a) => a !== option)
          : [...prev, option],
      );
    } else {
      // Для SINGLE сразу выбираем один ответ и отправляем
      setSelectedAnswers([option]);
      setIsSubmitted(true);
      socket.emit("submit-answer", { pin, playerName, answer: option });
    }
  };

  // Тикающий таймер и автоблокировка
  useEffect(() => {
    if (isPlaying && !isGameOver && timeLeft > 0 && !isSubmitted) {
      const timerId = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
      return () => clearInterval(timerId);
    } else if (timeLeft === 0 && isPlaying && !isSubmitted) {
      // Время вышло! Блокируем ответы
      setIsSubmitted(true);
    }
  }, [isPlaying, isGameOver, timeLeft, isSubmitted]);

  // Кнопка для ручной отправки MULTIPLE ответов
  const handleSubmitMultiple = () => {
    if (selectedAnswers.length === 0) return;
    setIsSubmitted(true);
    socket.emit("submit-answer", { pin, playerName, answer: selectedAnswers });
  };

  if (error) {
    return (
      <div className="w-full max-w-md bg-red-950/30 border border-red-500/30 text-red-400 font-mono text-xs p-4 rounded-lg text-center relative z-10">
        [Сбой сетевого подключения]: {error}
      </div>
    );
  }

  // --- ЭКРАН ИТОГОВ ---
  if (isGameOver) {
    return (
      <div className="bg-zinc-900/90 border border-zinc-800 p-8 rounded-xl shadow-2xl text-center w-full max-w-md relative z-10 before:absolute before:top-0 before:left-0 before:w-4 before:h-4 before:border-t-2 before:border-l-2 before:border-cyan-500 after:absolute after:bottom-0 after:right-0 after:w-4 after:h-4 after:border-b-2 after:border-r-2 after:border-cyan-500">
        <h1 className="text-xl font-mono font-bold uppercase tracking-tight text-zinc-100 mb-1">
          Сессия завершена<span className="text-cyan-400">_</span>
        </h1>
        <p className="text-zinc-500 font-mono text-xs uppercase tracking-wider mb-6">
          // РЕЗУЛЬТАТЫ_СИНХРОНИЗАЦИИ
        </p>

        <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-5 mb-4 font-mono">
          <div className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">
            Итоговое место в рейтинге
          </div>
          <div className="text-5xl font-bold tracking-tight text-cyan-400">
            #{rank}
          </div>
        </div>

        <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-5 font-mono">
          <div className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">
            Зарегистрировано баллов
          </div>
          <div className="text-3xl font-bold text-white">
            {finalScore} <span className="text-xs text-zinc-500">PTS</span>
          </div>
        </div>
      </div>
    );
  }

  // --- ЭКРАН ВОПРОСА ---
  if (isPlaying && currentQuestion) {
    return (
      <div className="w-full max-w-md relative z-10">
        {/* Карточка текущего статуса вопроса */}
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl mb-5 text-center relative overflow-hidden pt-10">
          {currentQuestion.type === "MULTIPLE" && (
            <div className="absolute top-0 left-0 right-0 bg-cyan-950/60 border-b border-cyan-500/30 text-[9px] font-mono font-black text-cyan-400 py-1 uppercase tracking-widest">
              [Режим мульти-выбора // Отметьте несколько]
            </div>
          )}

          {/* Селектор визуального таймера */}
          <div
            className={`text-xl font-mono font-bold tracking-tight mb-2 ${timeLeft <= 5 ? "text-red-500 animate-pulse" : "text-cyan-400"}`}
          >
            Тайм-лимит: {timeLeft} сек
          </div>

          <h2 className="text-base font-mono font-bold text-zinc-200 uppercase tracking-tight">
            {currentQuestion.text}
          </h2>
        </div>

        {/* ВАРИАНТЫ ОТВЕТОВ В СТИЛЕ ТЕРМИНАЛА */}
        <div className="grid grid-cols-1 gap-3">
          {currentQuestion.options.map((opt: string, idx: number) => {
            const isSelected = selectedAnswers.includes(opt);

            const btnStyle = isSelected
              ? "bg-cyan-500 text-zinc-950 font-bold border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]"
              : isSubmitted
                ? "bg-zinc-950 border-zinc-900 text-zinc-700 opacity-40 cursor-not-allowed"
                : "bg-zinc-900 border-zinc-800 hover:border-zinc-700 text-zinc-300";

            return (
              <button
                key={idx}
                disabled={isSubmitted}
                onClick={() => handleToggleAnswer(opt)}
                className={`w-full p-4 rounded-lg border font-mono text-sm tracking-wide transition-all text-center focus:outline-none ${btnStyle}`}
              >
                {isSelected ? `[✓] ${opt}` : `[ ] ${opt}`}
              </button>
            );
          })}
        </div>

        {/* Интерактивная кнопка ручной отправки MULTIPLE ответов */}
        {currentQuestion.type === "MULTIPLE" && !isSubmitted && (
          <button
            onClick={handleSubmitMultiple}
            disabled={selectedAnswers.length === 0}
            className="w-full mt-5 py-3.5 bg-emerald-500 text-zinc-950 font-mono font-bold tracking-widest text-xs rounded-lg hover:bg-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)] transition-all uppercase disabled:opacity-30 disabled:pointer-events-none"
          >
            Подтвердить выбранные узлы ➔
          </button>
        )}

        {isSubmitted && (
          <div className="text-center mt-6 animate-pulse font-mono text-xs text-zinc-500 uppercase tracking-wider">
            {timeLeft === 0
              ? "// Время вышло. Ожидание мастер-сервера... ⏳"
              : "// Пакет отправлен. Ожидание результатов... ⏳"}
          </div>
        )}
      </div>
    );
  }

  // --- ЭКРАН ЛОББИ ОЖИДАНИЯ СТАРТА ---
  return (
    <div className="bg-zinc-900 border border-zinc-800 p-8 text-center w-full max-w-md rounded-xl relative z-10 before:absolute before:top-0 before:left-0 before:w-4 before:h-4 before:border-t-2 before:border-l-2 before:border-cyan-500">
      <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 mb-1 block">
        // ПОДКЛЮЧЕННЫЙ_КЛИЕНТ
      </span>
      <h1 className="text-xl font-mono font-bold text-zinc-100 uppercase tracking-tight mb-4">
        Привет, <span className="text-cyan-400">{playerName}</span>!
      </h1>
      <p className="text-xs font-mono tracking-wide text-zinc-400 uppercase leading-relaxed border-t border-zinc-800/80 pt-4">
        {status}
      </p>
    </div>
  );
}

export default function PlayerRoomPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Технологичный фоновый паттерн и неоновые линии */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-15 pointer-events-none"></div>
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>

      <Suspense
        fallback={
          <div className="font-mono text-xs text-cyan-400 uppercase tracking-widest animate-pulse">
            [Считывание конфигурации сетевого шлюза...]
          </div>
        }
      >
        <RoomContent />
      </Suspense>
    </div>
  );
}
