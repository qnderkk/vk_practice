"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { io, Socket } from "socket.io-client";

let socket: Socket;

export default function HostGamePage() {
  const params = useParams();
  const quizId = params.id as string;

  const [quiz, setQuiz] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [pin, setPin] = useState<string>("");
  const [players, setPlayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isShowingResult, setIsShowingResult] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answersCount, setAnswersCount] = useState(0);

  const [isGameOver, setIsGameOver] = useState(false);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  const [hostId, setHostId] = useState<string>("");

  useEffect(() => {
    const storedUser = localStorage.getItem("quiz_user");
    if (storedUser) {
      setHostId(JSON.parse(storedUser).id);
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [quizRes, questionsRes] = await Promise.all([
          fetch(`/api/quizzes/${quizId}`),
          fetch(`/api/questions?quizId=${quizId}`),
        ]);
        if (quizRes.ok) setQuiz((await quizRes.json()).quiz);
        if (questionsRes.ok)
          setQuestions((await questionsRes.json()).questions);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [quizId]);

  useEffect(() => {
    socket = io("http://localhost:3001");
    socket.emit("create-room", quizId);

    socket.on("room-created", (newPin) => setPin(newPin));
    socket.on("players-updated", (updatedPlayers) =>
      setPlayers(updatedPlayers),
    );
    socket.on("player-answered", () => setAnswersCount((prev) => prev + 1));

    socket.on("game-over", (finalScores) => {
      setLeaderboard(finalScores);
      setIsPlaying(false);
      setIsGameOver(true);
    });

    return () => {
      socket.disconnect();
    };
  }, [quizId]);

  useEffect(() => {
    if (isGameOver && leaderboard.length > 0 && quiz && hostId) {
      const saveResults = async () => {
        try {
          await fetch("/api/games/save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              quizId: quiz.id,
              quizTitle: quiz.title,
              hostId: hostId,
              leaderboard: leaderboard,
            }),
          });
          console.log("✅ Результаты успешно сохранены в базу!");
        } catch (error) {
          console.error("❌ Ошибка сохранения результатов:", error);
        }
      };
      saveResults();
    }
  }, [isGameOver, leaderboard, quiz, hostId]);

  useEffect(() => {
    if (isPlaying && !isGameOver && timeLeft > 0) {
      const timerId = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
      return () => clearInterval(timerId);
    }
  }, [isPlaying, isGameOver, timeLeft]);

  const handleStartGame = () => {
    if (!pin || questions.length === 0) return alert("Нет вопросов!");
    setIsPlaying(true);
    socket.emit("start-game", pin);
    const limit = quiz?.timeLimit || 20;
    setTimeLeft(limit);
    socket.emit("send-question", {
      pin,
      question: { ...questions[0], timeLimit: limit },
    });
  };

  // Кнопка "Показать ответ"
  const handleRevealAnswer = () => {
    setIsShowingResult(true);
    setTimeLeft(0); // Останавливаем таймер, если он еще шел
    socket.emit("reveal-answer", pin);
  };

  //Кнопка "Следующий вопрос"
  const handleNextQuestion = () => {
    const nextIndex = currentQuestionIndex + 1;
    if (nextIndex < questions.length) {
      setCurrentQuestionIndex(nextIndex);
      setAnswersCount(0);
      setIsShowingResult(false); // Сбрасываем экран ответа

      const limit = quiz?.timeLimit || 20;
      setTimeLeft(limit);
      socket.emit("send-question", {
        pin,
        question: { ...questions[nextIndex], timeLimit: limit },
      });
    } else {
      socket.emit("end-game", pin);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 font-mono text-cyan-400 flex items-center justify-center tracking-widest uppercase animate-pulse">
        [Инициализация сессии WebSocket...]
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center py-12 px-4 relative overflow-hidden font-sans">
      {/* Технологичный фоновый паттерн */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-15 pointer-events-none"></div>
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>

      <div className="max-w-4xl w-full relative z-10 flex flex-col items-center">
        {isGameOver ? (
          /* --- ЭКРАН ПОБЕДИТЕЛЕЙ (ЛИДЕРБОРД) --- */
          <div className="w-full max-w-2xl text-center">
            <h1 className="text-3xl font-mono font-bold uppercase tracking-wider mb-10 text-zinc-100">
              // ИГРОВАЯ_СЕССИЯ_ЗАВЕРШЕНА{" "}
              <span className="text-cyan-400">[ФИНАЛ]</span>
            </h1>

            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl shadow-2xl relative before:absolute before:top-0 before:left-0 before:w-3 before:h-3 before:border-t-2 before:border-l-2 before:border-cyan-500">
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest text-left mb-4">
                // ИТОГОВЫЙ_ДАМП_РЕЗУЛЬТАТОВ:
              </div>
              {leaderboard.map((player, idx) => (
                <div
                  key={idx}
                  className={`flex justify-between items-center p-4 mb-3 rounded-lg border font-mono text-sm ${
                    idx === 0
                      ? "bg-amber-950/30 border-amber-500/50 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.1)]"
                      : idx === 1
                        ? "bg-zinc-800/40 border-zinc-600 text-zinc-300"
                        : idx === 2
                          ? "bg-orange-950/30 border-orange-700/50 text-orange-400"
                          : "bg-zinc-950/60 border-zinc-800/80 text-zinc-400"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-base font-bold w-6 text-left">
                      {idx === 0
                        ? "🥇"
                        : idx === 1
                          ? "🥈"
                          : idx === 2
                            ? "🥉"
                            : `[${idx + 1}]`}
                    </div>
                    <span className="text-base font-bold text-zinc-200">
                      {player.name}
                    </span>
                  </div>
                  <div className="text-base font-bold text-cyan-400">
                    {player.score} PTS
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="/dashboard"
              className="inline-block mt-10 px-6 py-3 font-mono text-xs uppercase tracking-wider border border-zinc-700 text-zinc-400 hover:border-cyan-500 hover:text-cyan-400 rounded transition-all duration-200"
            >
              [Вернуться в Панель управления]
            </Link>
          </div>
        ) : !isPlaying ? (
          /* --- ЛОББИ ОЖИДАНИЯ --- */
          <>
            <Link
              href="/dashboard"
              className="self-start text-zinc-500 hover:text-cyan-400 font-mono text-xs uppercase tracking-wider mb-6"
            >
              [← Назад в панель]
            </Link>

            <div className="bg-zinc-900 border border-zinc-800 p-10 w-full text-center shadow-2xl rounded-xl mb-8 relative before:absolute before:top-0 before:left-0 before:w-4 before:h-4 before:border-t-2 before:border-l-2 before:border-cyan-500">
              <h1 className="text-xs font-mono uppercase tracking-widest text-zinc-500 mb-3">
                // ТОЧКА_ВХОДА_ДЛЯ_ПОДКЛЮЧЕНИЯ
              </h1>
              <div className="text-7xl font-mono font-black tracking-widest text-cyan-400 drop-shadow-[0_0_20px_rgba(6,182,212,0.25)]">
                {pin ? pin : "...."}
              </div>
            </div>

            <div className="w-full flex justify-between items-center mb-6 border-b border-zinc-800 pb-4 font-mono">
              <h2 className="text-lg font-bold uppercase tracking-tight">
                Активные узлы (Игроки):{" "}
                <span className="text-cyan-400">{players.length}</span>
              </h2>
              <button
                onClick={handleStartGame}
                disabled={players.length === 0}
                className="px-6 py-2.5 bg-cyan-500 text-zinc-950 font-bold text-xs tracking-widest uppercase rounded hover:bg-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)] transition-all disabled:opacity-30"
              >
                Запустить сессию ➔
              </button>
            </div>

            {/* Сетка игроков в виде хакерских тегов */}
            <div className="w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-2">
              {players.map((player, idx) => (
                <div
                  key={idx}
                  className="bg-zinc-900/60 border border-zinc-800 text-zinc-300 font-mono text-sm p-3 rounded-lg text-center relative overflow-hidden before:absolute before:left-0 before:top-0 before:bottom-0 before:w-[3px] before:bg-cyan-500"
                >
                  {player.name}
                </div>
              ))}
            </div>
          </>
        ) : (
          /* --- ЭКРАН ТЕКУЩЕГО ВОПРОСА --- */
          <div className="w-full">
            {/* Панель метрик сверху */}
            <div className="flex justify-between items-center mb-6 bg-zinc-900 border border-zinc-800 p-4 rounded-xl w-full font-mono text-xs uppercase tracking-wider">
              <span className="text-zinc-400">
                Индекс:{" "}
                <strong className="text-white">
                  {currentQuestionIndex + 1} / {questions.length}
                </strong>
              </span>

              <div
                className={`text-base font-bold tracking-tight px-3 py-1 border border-zinc-800 bg-zinc-950 rounded ${timeLeft <= 5 ? "text-red-500 border-red-500/30 animate-pulse" : "text-cyan-400"}`}
              >
                Таймер: {timeLeft} сек
              </div>

              <span className="text-zinc-400">
                Отклики:{" "}
                <strong className="text-emerald-400">
                  {answersCount} / {players.length}
                </strong>
              </span>
            </div>

            {/* Тело вопроса */}
            <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-xl text-center shadow-2xl mb-6 relative before:absolute before:top-0 before:left-0 before:w-4 before:h-4 before:border-t-2 before:border-l-2 before:border-cyan-500">
              {currentQuestion?.imageUrl && (
                <img
                  src={currentQuestion.imageUrl}
                  alt="img"
                  className="max-h-64 mx-auto border border-zinc-800 rounded-lg mb-6 bg-zinc-950 p-2"
                />
              )}
              <h2 className="text-2xl font-mono font-bold text-zinc-100 uppercase tracking-tight">
                {currentQuestion?.text}
              </h2>
            </div>

            {/* Варианты ответов */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {currentQuestion?.options.map((opt: string, idx: number) => {
                const isCorrect =
                  isShowingResult &&
                  currentQuestion.correctAnswers?.includes(opt);
                const isWrong = isShowingResult && !isCorrect;

                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-lg text-sm font-mono text-center border transition-all duration-200 ${
                      isCorrect
                        ? "bg-emerald-950/40 text-emerald-400 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.15)] font-bold scale-[1.01]"
                        : isWrong
                          ? "bg-zinc-950 text-zinc-700 border-zinc-900 opacity-30"
                          : "bg-zinc-900 border-zinc-800 text-zinc-300"
                    }`}
                  >
                    {opt} {isCorrect && " [✓]"}
                  </div>
                );
              })}
            </div>

            {/* Кнопка навигации ведущего */}
            <div className="flex justify-end">
              {!isShowingResult ? (
                <button
                  onClick={handleRevealAnswer}
                  className="px-6 py-3 bg-cyan-500 text-zinc-950 font-mono font-bold text-xs tracking-wider uppercase rounded hover:bg-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)] transition-all"
                >
                  Показать правильный ответ 👁️
                </button>
              ) : (
                <button
                  onClick={handleNextQuestion}
                  className="px-6 py-3 bg-zinc-100 text-zinc-950 font-mono font-bold text-xs tracking-wider uppercase rounded hover:bg-cyan-400 transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                >
                  {currentQuestionIndex + 1 === questions.length
                    ? "Показать итоги сессии 🏆"
                    : "Следующий вопрос ➔"}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
