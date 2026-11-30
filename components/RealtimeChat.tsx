'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function RealtimeChat({ user }: { user: any }) {
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    const fetchMessages = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: true });
      if (data) setMessages(data);
    };
    fetchMessages();

    const channel = supabase
      .channel('realtime-chat')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          setMessages((prev) => [...prev, payload.new]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    await supabase.from('messages').insert({
      sender_id: user.id,
      sender_name: user.full_name,
      sender_role: user.role,
      content: newMessage,
    });
    setNewMessage('');
  };

  return (
    <div className="border rounded-xl bg-white shadow-sm flex flex-col h-96">
      <div className="p-3 bg-blue-600 text-white font-semibold rounded-t-xl">
        Diskusi Live (Guru & Siswa)
      </div>
      <div className="flex-1 p-3 overflow-y-auto space-y-2 bg-slate-50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`p-2 rounded-lg max-w-[80%] text-sm ${
              msg.sender_id === user.id ? 'bg-blue-100 ml-auto' : 'bg-white border'
            }`}
          >
            <div className="font-bold text-xs text-gray-600">
              {msg.sender_name}{' '}
              <span className="uppercase text-[10px] bg-gray-200 px-1 rounded">
                {msg.sender_role}
              </span>
            </div>
            <p className="mt-1">{msg.content}</p>
          </div>
        ))}
      </div>
      <form onSubmit={sendMessage} className="p-2 border-t flex gap-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Tulis pesan..."
          className="flex-1 border rounded-lg px-3 py-1.5 text-sm"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium"
        >
          Kirim
        </button>
      </form>
    </div>
  );
}
