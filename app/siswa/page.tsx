'use client';
import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import RealtimeChat from '@/components/RealtimeChat';

export default function SiswaDashboard() {
  const [user, setUser] = useState<any>(null);
  const [myClasses, setMyClasses] = useState<any[]>([]);
  const [activeExamClass, setActiveExamClass] = useState<string | null>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [warnings, setWarnings] = useState(0);
  const [timeLeft, setTimeLeft] = useState(600);
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem('lms_user');
    if (!stored) return router.push('/');
    const parsed = JSON.parse(stored);
    if (parsed.role !== 'siswa') return router.push('/admin');
    setUser(parsed);
    fetchMyClasses(parsed.id);
  }, [router]);

  const fetchMyClasses = async (userId: string) => {
    const { data } = await supabase
      .from('class_members')
      .select('class_id, classes(id, name)')
      .eq('user_id', userId);
    if (data) setMyClasses(data.map((d: any) => d.classes));
  };

  const startExam = async (classId: string) => {
    const { data } = await supabase
      .from('questions')
      .select('*')
      .eq('class_id', classId);
    if (!data || data.length === 0)
      return alert('Belum ada soal ujian di kelas ini.');
    setQuestions(data);
    setActiveExamClass(classId);
    setWarnings(0);
    setTimeLeft(600);
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  };

  const submitExam = useCallback(async () => {
    if (!activeExamClass || !user) return;
    let correctCount = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.correct_answer) correctCount++;
    });
    const finalScore = Math.round((correctCount / questions.length) * 100);

    await supabase.from('exam_results').insert({
      student_id: user.id,
      class_id: activeExamClass,
      score: finalScore,
      cheat_warnings: warnings,
    });

    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    alert(`Ujian Selesai! Nilai kamu: ${finalScore} (Pelanggaran: ${warnings}x)`);
    setActiveExamClass(null);
  }, [activeExamClass, answers, questions, user, warnings]);

  useEffect(() => {
    if (!activeExamClass) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setWarnings((prev) => {
          const next = prev + 1;
          alert(
            `PERINGATAN ANTI-CHEAT (${next}/3): Dilarang berpindah tab atau membuka aplikasi lain saat ujian!`
          );
          if (next >= 3) submitExam();
          return next;
        });
      }
    };

    const disableContext = (e: MouseEvent) => e.preventDefault();
    const disableCopy = (e: ClipboardEvent) => e.preventDefault();

    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('contextmenu', disableContext);
    document.addEventListener('copy', disableCopy);

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          submitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('contextmenu', disableContext);
      document.removeEventListener('copy', disableCopy);
      clearInterval(timer);
    };
  }, [activeExamClass, submitExam]);

  if (!user) return null;

  if (activeExamClass) {
    return (
      <div className="min-h-screen bg-slate-900 text-white p-6 select-none">
        <div className="max-w-3xl mx-auto bg-slate-800 p-6 rounded-xl shadow-lg space-y-6">
          <div className="flex justify-between items-center border-b border-slate-700 pb-4">
            <div>
              <span className="bg-red-600 text-xs px-2 py-1 rounded font-bold">
                MODE CBT ANTI-CHEAT AKTIF
              </span>
              <p className="text-xs text-slate-400 mt-1">
                Peringatan Pindah Tab: {warnings} / 3
              </p>
            </div>
            <div className="text-xl font-mono font-bold text-yellow-400">
              Sisa Waktu: {Math.floor(timeLeft / 60)}:
              {String(timeLeft % 60).padStart(2, '0')}
            </div>
          </div>

          <div className="space-y-6">
            {questions.map((q, idx) => (
              <div key={q.id} className="bg-slate-700 p-4 rounded-lg space-y-3">
                <p className="font-medium">
                  {idx + 1}. {q.question_text}
                </p>
                <div className="grid grid-cols-1 gap-2 text-sm">
                  {['A', 'B', 'C', 'D'].map((opt) => (
                    <label
                      key={opt}
                      className="flex items-center gap-2 bg-slate-600 p-2.5 rounded cursor-pointer hover:bg-slate-500"
                    >
                      <input
                        type="radio"
                        name={q.id}
                        value={opt}
                        checked={answers[q.id] === opt}
                        onChange={() => setAnswers({ ...answers, [q.id]: opt })}
                      />
                      <span>
                        {opt}. {q[`option_${opt.toLowerCase()}`]}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={submitExam}
            className="w-full bg-green-600 hover:bg-green-700 py-3 rounded-lg font-bold"
          >
            Kumpulkan Jawaban Ujian
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm">
          <div>
            <h1 className="text-xl font-bold">Halo, {user.full_name}</h1>
            <p className="text-sm text-gray-500">
              Portal Belajar & Ujian CBT Siswa
            </p>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem('lms_user');
              router.push('/');
            }}
            className="bg-red-500 text-white px-4 py-2 rounded-lg text-sm"
          >
            Keluar
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white p-5 rounded-xl shadow-sm space-y-4">
            <h2 className="font-bold text-lg border-b pb-2">
              Kelas & Ujian CBT Tersedia
            </h2>
            {myClasses.length === 0 ? (
              <p className="text-sm text-gray-500">
                Kamu belum dimasukkan ke kelas mana pun oleh Admin.
              </p>
            ) : (
              myClasses.map((c) => (
                <div
                  key={c.id}
                  className="border p-4 rounded-lg flex justify-between items-center"
                >
                  <span className="font-semibold">{c.name}</span>
                  <button
                    onClick={() => startExam(c.id)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
                  >
                    Mulai Ujian CBT
                  </button>
                </div>
              ))
            )}
          </div>

          <RealtimeChat user={user} />
        </div>
      </div>
    </div>
  );
}
