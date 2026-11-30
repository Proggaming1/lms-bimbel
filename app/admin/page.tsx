'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import RealtimeChat from '@/components/RealtimeChat';

export default function AdminDashboard() {
  const [user, setUser] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);

  const [sName, setSName] = useState('');
  const [sUser, setSUser] = useState('');
  const [sPass, setSPass] = useState('');
  const [className, setClassName] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');

  const [qClass, setQClass] = useState('');
  const [qText, setQText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correct, setCorrect] = useState('A');

  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem('lms_user');
    if (!stored) return router.push('/');
    const parsed = JSON.parse(stored);
    if (parsed.role === 'siswa') return router.push('/siswa');
    setUser(parsed);
    loadData();
  }, [router]);

  const loadData = async () => {
    const { data: st } = await supabase.from('users').select('*').eq('role', 'siswa');
    const { data: cl } = await supabase.from('classes').select('*');
    const { data: res } = await supabase
      .from('exam_results')
      .select('*, users(full_name), classes(name)');
    if (st) setStudents(st);
    if (cl) setClasses(cl);
    if (res) setResults(res);
  };

  const createStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    await supabase.from('users').insert({
      full_name: sName,
      username: sUser,
      password: sPass,
      role: 'siswa',
    });
    setSName('');
    setSUser('');
    setSPass('');
    alert('Akun siswa berhasil didaftarkan!');
    loadData();
  };

  const createClass = async (e: React.FormEvent) => {
    e.preventDefault();
    await supabase.from('classes').insert({ name: className });
    setClassName('');
    alert('Kelas baru berhasil dibuat!');
    loadData();
  };

  const assignStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClass || !selectedStudent) return;
    await supabase
      .from('class_members')
      .insert({ class_id: selectedClass, user_id: selectedStudent });
    alert('Siswa berhasil dimasukkan ke kelas!');
  };

  const createQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qClass) return alert('Pilih kelas terlebih dahulu');
    await supabase.from('questions').insert({
      class_id: qClass,
      question_text: qText,
      option_a: optA,
      option_b: optB,
      option_c: optC,
      option_d: optD,
      correct_answer: correct,
    });
    setQText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    alert('Soal CBT berhasil ditambahkan!');
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm">
          <div>
            <h1 className="text-xl font-bold">
              Panel {user.role.toUpperCase()} — {user.full_name}
            </h1>
            <p className="text-sm text-gray-500">
              Manajemen Akun Siswa, Kelas, Bank Soal CBT & Diskusi Live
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
              1. Daftarkan Akun Siswa Baru
            </h2>
            <form onSubmit={createStudent} className="space-y-3">
              <input
                required
                placeholder="Nama Lengkap Siswa"
                value={sName}
                onChange={(e) => setSName(e.target.value)}
                className="w-full border p-2 rounded"
              />
              <input
                required
                placeholder="Username Login Siswa"
                value={sUser}
                onChange={(e) => setSUser(e.target.value)}
                className="w-full border p-2 rounded"
              />
              <input
                required
                placeholder="Password Login Siswa"
                value={sPass}
                onChange={(e) => setSPass(e.target.value)}
                className="w-full border p-2 rounded"
              />
              <button className="bg-blue-600 text-white px-4 py-2 rounded w-full">
                Simpan Akun Siswa
              </button>
            </form>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm space-y-4">
            <h2 className="font-bold text-lg border-b pb-2">
              2. Buat Kelas & Masukkan Siswa
            </h2>
            <form onSubmit={createClass} className="flex gap-2">
              <input
                required
                placeholder="Nama Kelas Baru"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="flex-1 border p-2 rounded"
              />
              <button className="bg-green-600 text-white px-4 py-2 rounded">
                Buat
              </button>
            </form>
            <form onSubmit={assignStudent} className="space-y-2 pt-2 border-t">
              <select
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full border p-2 rounded"
              >
                <option value="">-- Pilih Kelas --</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="w-full border p-2 rounded"
              >
                <option value="">-- Pilih Siswa Terdaftar --</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.full_name} ({s.username})
                  </option>
                ))}
              </select>
              <button className="bg-indigo-600 text-white px-4 py-2 rounded w-full">
                Masukkan Siswa ke Kelas
              </button>
            </form>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm space-y-3">
            <h2 className="font-bold text-lg border-b pb-2">
              3. Buat Soal Ujian CBT
            </h2>
            <form onSubmit={createQuestion} className="space-y-2">
              <select
                required
                onChange={(e) => setQClass(e.target.value)}
                className="w-full border p-2 rounded"
              >
                <option value="">-- Pilih Kelas Tujuan Soal --</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <textarea
                required
                placeholder="Tulis Pertanyaan..."
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                className="w-full border p-2 rounded"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="Pilihan A"
                  value={optA}
                  onChange={(e) => setOptA(e.target.value)}
                  className="border p-2 rounded"
                />
                <input
                  required
                  placeholder="Pilihan B"
                  value={optB}
                  onChange={(e) => setOptB(e.target.value)}
                  className="border p-2 rounded"
                />
                <input
                  required
                  placeholder="Pilihan C"
                  value={optC}
                  onChange={(e) => setOptC(e.target.value)}
                  className="border p-2 rounded"
                />
                <input
                  required
                  placeholder="Pilihan D"
                  value={optD}
                  onChange={(e) => setOptD(e.target.value)}
                  className="border p-2 rounded"
                />
              </div>
              <select
                value={correct}
                onChange={(e) => setCorrect(e.target.value)}
                className="w-full border p-2 rounded"
              >
                <option value="A">Kunci Jawaban: A</option>
                <option value="B">Kunci Jawaban: B</option>
                <option value="C">Kunci Jawaban: C</option>
                <option value="D">Kunci Jawaban: D</option>
              </select>
              <button className="bg-blue-600 text-white px-4 py-2 rounded w-full">
                Simpan Soal CBT
              </button>
            </form>
          </div>

          <RealtimeChat user={user} />
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm">
          <h2 className="font-bold text-lg mb-3">
            Rekap Nilai & Log Anti-Cheat Siswa
          </h2>
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b bg-slate-50">
                <th className="p-2">Nama Siswa</th>
                <th className="p-2">Kelas</th>
                <th className="p-2">Nilai</th>
                <th className="p-2">Pelanggaran Pindah Tab</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.id} className="border-b">
                  <td className="p-2">{r.users?.full_name}</td>
                  <td className="p-2">{r.classes?.name}</td>
                  <td className="p-2 font-bold">{r.score}</td>
                  <td className="p-2 text-red-600 font-semibold">
                    {r.cheat_warnings}x pelanggaran
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
