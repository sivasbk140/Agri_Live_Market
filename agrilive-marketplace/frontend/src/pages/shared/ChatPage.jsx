import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client/dist/sockjs.min.js';
import api from '../../api/axios';
import { useAuthStore } from '../../store/authStore';
import Spinner from '../../components/Spinner';
import { Send } from 'lucide-react';
import { format } from 'date-fns';

export default function ChatPage() {
  const { inquiryId } = useParams();
  const { user, token } = useAuthStore();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [stompClient, setStompClient] = useState(null);
  const bottomRef = useRef(null);
  const qc = useQueryClient();

  // Load existing messages
  const { isLoading } = useQuery({
    queryKey: ['messages', inquiryId],
    queryFn: () => api.get(`/messages/${inquiryId}`, { params: { page: 0, size: 100 } }).then(r => {
      setMessages(r.data.data.content || []);
      return r.data.data;
    }),
  });

  // WebSocket connection
  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS('/ws'),
      connectHeaders: { Authorization: `Bearer ${token}` },
      onConnect: () => {
        client.subscribe(`/user/queue/messages`, (frame) => {
          const msg = JSON.parse(frame.body);
          if (msg.inquiryId === inquiryId) {
            setMessages(prev => [...prev, msg]);
          }
        });
      },
    });
    client.activate();
    setStompClient(client);

    return () => client.deactivate();
  }, [inquiryId, token]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMutation = useMutation({
    mutationFn: (content) => api.post('/messages', { inquiryId, content }),
    onSuccess: ({ data }) => {
      setMessages(prev => [...prev, data.data]);
      setInput('');
    },
  });

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMutation.mutate(input.trim());
  };

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto">
      <div className="card mb-4">
        <h1 className="font-semibold">Inquiry Chat</h1>
        <p className="text-sm text-gray-500">Direct conversation about this listing inquiry</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 px-1 mb-4" style={{ maxHeight: '60vh' }}>
        {isLoading ? (
          <Spinner className="py-10" />
        ) : messages.length === 0 ? (
          <p className="text-center text-gray-400 py-10">No messages yet. Say hello!</p>
        ) : (
          messages.map((msg, i) => {
            const isMe = msg.senderId === user?.id;
            return (
              <div key={msg.id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm
                  ${isMe
                    ? 'bg-primary-600 text-white rounded-br-sm'
                    : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm shadow-sm'}`}>
                  {!isMe && <p className="text-xs font-semibold mb-0.5 text-primary-600">{msg.senderName}</p>}
                  <p>{msg.content}</p>
                  <p className={`text-xs mt-1 ${isMe ? 'text-primary-200' : 'text-gray-400'}`}>
                    {msg.createdAt ? format(new Date(msg.createdAt), 'hh:mm a') : ''}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          className="input flex-1"
          placeholder="Type a message..."
        />
        <button type="submit" className="btn-primary px-4" disabled={!input.trim() || sendMutation.isPending}>
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
