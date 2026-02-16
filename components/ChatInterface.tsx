
import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';

interface ChatInterfaceProps {
  messages: Message[];
  currentUser: string;
  onSendMessage: (text: string) => void;
  onAskTutor: (question: string) => void;
  isRefreshing: boolean;
  onDeleteMessage: (id: string | number) => void;
  onEditMessage: (id: string | number, text: string) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  messages, 
  currentUser, 
  onSendMessage, 
  onAskTutor,
  isRefreshing,
  onDeleteMessage,
  onEditMessage
}) => {
  const [inputText, setInputText] = useState('');
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    
    if (editingId !== null) {
      onEditMessage(editingId, inputText);
      setEditingId(null);
    } else {
      onSendMessage(inputText);
    }
    setInputText('');
  };

  const handleAskTutor = () => {
    if (!inputText.trim()) return;
    onAskTutor(inputText);
    setInputText('');
  };

  const handleEdit = (msg: Message) => {
    setEditingId(msg.id);
    setInputText(msg.pesan);
  };

  const isImage = (text: string) => text.startsWith('data:image');

  return (
    <div className="flex-1 flex flex-col h-full bg-[#e5ddd5] chat-bg">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <div className="bg-white/80 backdrop-blur px-6 py-2 rounded-full text-sm text-gray-500 shadow-sm">
              Belum ada pesan. Mulailah diskusi!
            </div>
          </div>
        )}
        
        {messages.map((msg, idx) => {
          const isMe = msg.nama === currentUser;
          const isTutor = msg.nama === "Prof. AI Tutor";
          
          return (
            <div 
              key={`${msg.id}-${idx}`} 
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group`}
            >
              <div 
                className={`max-w-[85%] md:max-w-[70%] rounded-xl px-3 py-2 shadow-sm relative transition-all hover:shadow-md
                  ${isMe ? 'bg-[#dcf8c6] rounded-tr-none' : isTutor ? 'bg-blue-50 border-blue-200 border rounded-tl-none' : 'bg-white rounded-tl-none'}
                `}
              >
                <div className="flex items-center justify-between mb-1 gap-4">
                  <span className={`text-[10px] font-bold uppercase ${isMe ? 'text-green-700' : isTutor ? 'text-blue-700' : 'text-slate-500'}`}>
                    {msg.nama}
                  </span>
                  {isMe && (
                    <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                      <button 
                        onClick={() => handleEdit(msg)}
                        className="text-[10px] bg-white/50 px-1 rounded hover:bg-white"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => onDeleteMessage(msg.id)}
                        className="text-[10px] bg-red-100 px-1 rounded hover:bg-red-200 text-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>

                <div className="text-sm text-slate-800 break-words leading-relaxed">
                  {isImage(msg.pesan) ? (
                    <img 
                      src={msg.pesan} 
                      alt="Shared content" 
                      className="rounded-lg max-h-80 w-full object-contain cursor-pointer"
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = msg.pesan;
                        link.download = `IMG_${Date.now()}.png`;
                        link.click();
                      }}
                    />
                  ) : (
                    <p className={isTutor ? 'italic' : ''}>{msg.pesan}</p>
                  )}
                </div>

                <div className="text-[9px] text-gray-400 text-right mt-1">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {isMe && <span className="ml-1 text-blue-400">✓✓</span>}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-[#f0f2f5] p-3 border-t border-gray-200">
        {editingId !== null && (
          <div className="bg-yellow-50 px-4 py-1 text-xs text-yellow-700 flex items-center justify-between mb-2 rounded border border-yellow-200">
            <span>Mode Edit Pesan</span>
            <button onClick={() => { setEditingId(null); setInputText(''); }} className="font-bold">Batal</button>
          </div>
        )}
        <div className="max-w-4xl mx-auto flex items-end gap-2">
          <div className="flex-1 bg-white rounded-2xl flex items-end px-3 py-2 shadow-sm border border-gray-200 focus-within:ring-2 focus-within:ring-blue-500 transition-all">
            <button 
              onClick={() => document.getElementById('file-upload')?.click()}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              title="Upload Foto"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
            </button>
            <input 
              type="file" 
              id="file-upload" 
              className="hidden" 
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (file.size > 5 * 1024 * 1024) return alert("File terlalu besar (Maks 5MB)");
                const reader = new FileReader();
                reader.onloadend = () => onSendMessage(reader.result as string);
                reader.readAsDataURL(file);
              }}
            />
            <textarea 
              rows={1}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Tulis pesan..."
              className="flex-1 bg-transparent border-none focus:ring-0 text-sm md:text-base resize-none py-2 px-2 max-h-32"
            />
            <button 
              onClick={handleAskTutor}
              className="p-2 text-blue-500 hover:text-blue-700 transition-colors"
              title="Tanya AI Tutor"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </button>
          </div>
          <button 
            onClick={handleSend}
            disabled={!inputText.trim()}
            className="w-12 h-12 bg-[#075e54] text-white rounded-full flex items-center justify-center hover:bg-[#054c44] transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
        <div className="text-center mt-2">
           {isRefreshing && <span className="text-[10px] text-gray-400 italic">Memperbarui...</span>}
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
