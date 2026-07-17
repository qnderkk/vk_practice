"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<{ id: string; name: string } | null>(null);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]); // НОВОЕ: Состояние истории
  const [playedHistory, setPlayedHistory] = useState<any[]>([]); // НОВОЕ: Сыгранные
  const [isLoading, setIsLoading] = useState(true);

  const [joinPin, setJoinPin] = useState("");

  const handleJoinGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (joinPin.trim().length > 0 && user) {
      router.push(`/room/${joinPin}?name=${encodeURIComponent(user.name)}`);
    }
  };

  const handleDeleteQuiz = async (quizId: string) => {
    const confirmDelete = confirm(
      "Вы уверены, что хотите удалить этот квиз? Все его вопросы и статистика будут безвозвратно стерты!",
    );
    if (!confirmDelete) return;

    try {
      const res = await fetch(`/api/quizzes/${quizId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setQuizzes((prev) => prev.filter((q) => q.id !== quizId));
      } else {
        const data = await res.json();
        alert(data.message || "Ошибка при удалении квиза");
      }
    } catch (error) {
      console.error("Ошибка при удалении квиза:", error);
      alert("Произошла ошибка при отправке запроса");
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("quiz_user");
    if (!storedUser) {
      router.push("/login");
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);

    const fetchData = async () => {
      try {
        // Запрашиваем квизы И историю параллельно
        const [quizzesRes, historyRes] = await Promise.all([
          fetch(`/api/quizzes?creatorId=${parsedUser.id}`),
          fetch(`/api/history?userId=${parsedUser.id}`),
        ]);

        if (quizzesRes.ok) {
          const qData = await quizzesRes.json();
          setQuizzes(qData.quizzes);
        }

        if (historyRes.ok) {
          const hData = await historyRes.json();
          setHistory(hData.hostedGames);
          setPlayedHistory(hData.playedGames); // Сохраняем сыгранные
        }
      } catch (error) {
        console.error("Ошибка загрузки данных:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("quiz_user");
    router.push("/login");
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 font-mono text-cyan-400 flex items-center justify-center tracking-widest uppercase animate-pulse">
        [Загрузка протокола доступа...]
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans relative overflow-hidden">
      {/* Технологичный фоновый паттерн */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-15 pointer-events-none"></div>

      {/* Навигационная панель */}
      <header className="bg-zinc-900/80 backdrop-blur-md border-b border-zinc-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 border border-cyan-500 rounded flex items-center justify-center font-mono font-black text-sm text-cyan-400 bg-zinc-950 shadow-[2px_2px_0px_rgba(6,182,212,0.2)]">
              QUIZ
            </div>
          </div>
          <div className="flex items-center space-x-4 font-mono text-xs">
            <span className="text-zinc-400">
              USER: <span className="text-white font-bold">{user.name}</span>
            </span>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 border border-zinc-700 text-zinc-400 hover:border-red-500/50 hover:text-red-400 bg-zinc-950 rounded transition-all duration-200 uppercase tracking-wider"
            >
              [Выйти]
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        {/* Главная секция действий */}
        <div className="flex flex-col md:flex-row gap-6 mb-12">
          {/* Блок создания */}
          <div className="flex-1 bg-zinc-900/90 border border-zinc-800 p-8 rounded-xl flex flex-col justify-center items-start relative overflow-hidden before:absolute before:top-0 before:left-0 before:w-3 before:h-3 before:border-t-2 before:border-l-2 before:border-cyan-500">
            <span className="font-mono text-[10px] uppercase tracking-widest text-cyan-500 mb-1">
              // HOST_PANEL
            </span>
            <h1 className="text-2xl font-mono font-bold uppercase mb-2">
              Панель управления
            </h1>
            <p className="text-zinc-400 text-sm mb-6">
              Проектируйте новые викторины и управляйте сессиями.
            </p>
            <Link
              href="/create-quiz"
              className="px-5 py-2.5 font-mono text-xs tracking-wider uppercase font-bold rounded bg-cyan-500 text-zinc-950 hover:bg-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)] transition-all duration-200"
            >
              ➕ Создать квиз
            </Link>
          </div>

          {/* Блок быстрого старта */}
          <div className="flex-1 bg-zinc-900/90 border border-zinc-800 p-8 rounded-xl flex flex-col justify-center relative overflow-hidden after:absolute after:bottom-0 after:right-0 after:w-3 after:h-3 after:border-b-2 after:border-r-2 after:border-cyan-500">
            <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 mb-1">
              // CLIENT_JOIN
            </span>
            <h2 className="text-2xl font-mono font-bold uppercase mb-2">
              Быстрый запуск
            </h2>
            <p className="text-zinc-400 text-sm mb-5">
              Введите четырехзначный идентификатор для подключения.
            </p>

            <form onSubmit={handleJoinGame} className="flex gap-3">
              <input
                type="text"
                placeholder="PIN"
                maxLength={4}
                value={joinPin}
                onChange={(e) => setJoinPin(e.target.value.replace(/\D/g, ""))}
                className="w-24 px-2 py-2.5 bg-zinc-950 border border-zinc-700 rounded text-center text-xl font-mono font-bold text-cyan-400 focus:outline-none focus:border-cyan-500 transition-all placeholder:text-zinc-800"
              />
              <button
                type="submit"
                disabled={!joinPin}
                className="flex-1 px-4 py-2.5 bg-zinc-100 text-zinc-950 font-mono font-bold text-xs tracking-wider uppercase rounded hover:bg-cyan-400 hover:text-zinc-950 transition-all disabled:opacity-30"
              >
                Подключиться ➔
              </button>
            </form>
          </div>
        </div>

        {/* --- СЕКЦИЯ: МОИ КВИЗЫ --- */}
        <div className="mb-14">
          <div className="flex items-center space-x-2 mb-6 border-b border-zinc-800 pb-4">
            <span className="text-cyan-500 font-mono text-sm">#</span>
            <h2 className="text-xl font-mono font-bold uppercase tracking-tight">
              Библиотека квизов
            </h2>
          </div>

          {isLoading ? (
            <div className="animate-pulse font-mono text-xs text-zinc-500">
              [Получение конфигураций модулей...]
            </div>
          ) : quizzes.length === 0 ? (
            <div className="text-zinc-600 font-mono text-xs uppercase bg-zinc-900/40 p-6 border border-dashed border-zinc-800 rounded-lg text-center">
              Репозиторий квизов пуст.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {quizzes.map((quiz) => (
                <div
                  key={quiz.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 flex flex-col relative group hover:border-zinc-700 transition-all duration-200"
                >
                  <button
                    onClick={() => handleDeleteQuiz(quiz.id)}
                    className="absolute top-4 right-4 text-zinc-500 hover:text-red-400 bg-zinc-950 border border-zinc-800 hover:border-red-500/30 w-8 h-8 flex items-center justify-center rounded text-xs transition-all opacity-100 md:opacity-0 md:group-hover:opacity-100"
                    title="Удалить квиз"
                  >
                    🗑️
                  </button>

                  <h3 className="text-lg font-mono font-bold mb-2 pr-8 text-zinc-200">
                    {quiz.title}
                  </h3>
                  <p className="text-xs text-zinc-400 mb-6 flex-grow leading-relaxed">
                    {quiz.description}
                  </p>

                  <div className="grid grid-cols-2 gap-3 font-mono text-[11px] uppercase tracking-wider">
                    <Link
                      href={`/quiz/${quiz.id}`}
                      className="text-center py-2 bg-zinc-950 border border-zinc-800 rounded text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 transition-all"
                    >
                      [Спецификация]
                    </Link>
                    <Link
                      href={`/play/${quiz.id}`}
                      className="text-center py-2 bg-cyan-950/40 border border-cyan-500/30 text-cyan-400 rounded hover:bg-cyan-500 hover:text-zinc-950 transition-all font-bold"
                    >
                      [Запустить]
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* --- СЕКЦИЯ: ИСТОРИЯ ИГР --- */}
        <div className="mb-14">
          <div className="flex items-center space-x-2 mb-6 border-b border-zinc-800 pb-4">
            <span className="text-cyan-500 font-mono text-sm">#</span>
            <h2 className="text-xl font-mono font-bold uppercase tracking-tight">
              Логи проведенных игр
            </h2>
          </div>

          {isLoading ? (
            <div className="animate-pulse font-mono text-xs text-zinc-500">
              [Чтение дампа истории...]
            </div>
          ) : history.length === 0 ? (
            <div className="text-zinc-600 font-mono text-xs uppercase bg-zinc-900/40 p-8 border border-dashed border-zinc-800 rounded-lg text-center">
              Сервер не зафиксировал проведенных игровых сессий.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {history.map((game) => (
                <div
                  key={game.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                >
                  <div className="font-mono">
                    <h3 className="text-base font-bold text-zinc-200 uppercase tracking-tight">
                      {game.quizTitle}
                    </h3>
                    <span className="text-[10px] text-zinc-500">
                      TIMESTAMP:{" "}
                      {new Date(game.createdAt).toLocaleString("ru-RU")}
                    </span>
                  </div>

                  <div className="flex-grow max-w-xl w-full bg-zinc-950 border border-zinc-800 rounded-md p-4 font-mono">
                    <h4 className="text-[10px] uppercase text-cyan-500 font-bold mb-2 tracking-widest">
                      // СВОДКА_ТОП_3:
                    </h4>
                    <div className="flex flex-col gap-1.5 text-xs">
                      {game.players.slice(0, 3).map((player: any) => (
                        <div
                          key={player.id}
                          className="flex justify-between items-center text-zinc-300"
                        >
                          <span className="flex items-center gap-2">
                            <span className="text-[10px] text-zinc-500">
                              [{player.rank}]
                            </span>{" "}
                            {player.playerName}
                          </span>
                          <span className="font-bold text-cyan-400">
                            {player.score} PTS
                          </span>
                        </div>
                      ))}
                      {game.players.length === 0 && (
                        <span className="text-[11px] text-zinc-600 uppercase">
                          [Нет сохраненных данных игроков]
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* --- СЕКЦИЯ: МОИ УЧАСТИЯ --- */}
        <div>
          <div className="flex items-center space-x-2 mb-6 border-b border-zinc-800 pb-4">
            <span className="text-cyan-500 font-mono text-sm">#</span>
            <h2 className="text-xl font-mono font-bold uppercase tracking-tight">
              Внешние логи сессий (Участие)
            </h2>
          </div>

          {isLoading ? (
            <div className="animate-pulse font-mono text-xs text-zinc-500">
              [Анализ гостевых токенов...]
            </div>
          ) : playedHistory.length === 0 ? (
            <div className="text-zinc-600 font-mono text-xs uppercase bg-zinc-900/40 p-8 border border-dashed border-zinc-800 rounded-lg text-center">
              Вы еще не регистрировались как участник на удаленных узлах.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {playedHistory.map((play, idx) => (
                <div
                  key={idx}
                  className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-5 flex justify-between items-center"
                >
                  <div className="font-mono">
                    <h3 className="text-base font-bold text-zinc-200 mb-1">
                      {play.gameResult.quizTitle}
                    </h3>
                    <span className="text-[10px] text-zinc-500">
                      DATE:{" "}
                      {new Date(play.gameResult.createdAt).toLocaleDateString(
                        "ru-RU",
                      )}
                    </span>
                  </div>
                  <div className="text-right font-mono">
                    <div className="text-base font-bold text-cyan-400 uppercase tracking-tight">
                      RANK: #{play.rank}
                    </div>
                    <div className="text-[11px] font-bold text-zinc-400">
                      {play.score} PTS
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
