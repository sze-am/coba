
import React, { useState, useEffect, useCallback } from 'react';
import Layout from './components/Layout';
import { AppState, Message } from './types';
import { fetchMessages, postMessage, askTutor } from './services/academicApi';
import ChatInterface from './components/ChatInterface';

const SECRET_CODE = "21191108";

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.LANDING);
  const [authCode, setAuthCode] = useState('');
  const [userName, setUserName] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadMessages = useCallback(async () => {
    setIsRefreshing(true);
    const data = await fetchMessages();
    setMessages(data);
    setIsRefreshing(false);
  }, []);

  useEffect(() => {
    if (appState === AppState.CHAT) {
      loadMessages();
      const interval = setInterval(loadMessages, 5000);
      return () => clearInterval(interval);
    }
  }, [appState, loadMessages]);

  const handleAuth = () => {
    if (authCode === SECRET_CODE) {
      setAppState(AppState.NAME_VERIFICATION);
    } else {
      alert("Kode Otentikasi Salah.");
    }
  };

  const handleStartChat = () => {
    if (userName.trim()) {
      setAppState(AppState.CHAT);
    } else {
      alert("Mohon masukkan nama sesuai KTM.");
    }
  };

  const handleSendMessage = async (text: string) => {
    const success = await postMessage(userName, text, 'send');
    if (success) loadMessages();
  };

  const handleTutorQuery = async (question: string) => {
    // Add a local "sending" message for tutor
    const tutorResponse = await askTutor(question);
    // Ideally, we'd post this as a message from "AI Tutor" to the group
    await postMessage("Prof. AI Tutor", tutorResponse, 'send');
    loadMessages();
  };

  if (appState === AppState.CHAT) {
    return (
      <Layout title="SIAKAD - Studi Bahasa Arab" subtitle="Ruang Diskusi Kelas">
        <ChatInterface 
          messages={messages} 
          currentUser={userName} 
          onSendMessage={handleSendMessage}
          onAskTutor={handleTutorQuery}
          isRefreshing={isRefreshing}
          onDeleteMessage={(id) => postMessage(userName, '', 'delete', Number(id)).then(loadMessages)}
          onEditMessage={(id, text) => postMessage(userName, text, 'edit', Number(id)).then(loadMessages)}
        />
      </Layout>
    );
  }

  if (appState === AppState.NAME_VERIFICATION) {
    return (
      <Layout title="Verifikasi Identitas">
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center space-y-6">
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Verifikasi Mahasiswa</h2>
            <p className="text-gray-500 text-sm">Nama Anda akan tercatat dalam sistem diskusi kelas untuk keperluan absensi.</p>
            <input 
              type="text" 
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Nama Lengkap Sesuai KTM"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
            <button 
              onClick={handleStartChat}
              className="w-full bg-[#1a3a5f] text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-colors shadow-lg"
            >
              Masuk ke Ruang Diskusi
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Portal Akademik" subtitle="Studi Bahasa Arab">
      <div className="max-w-4xl mx-auto w-full p-6 md:p-12">
        <article className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="h-48 bg-slate-200 overflow-hidden relative">
            <img 
              src="https://picsum.photos/seed/academic/1200/400" 
              alt="Nahwu" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
              <h1 className="text-white text-3xl font-bold">Analisis Sintaksis Isim Tasniyah</h1>
            </div>
          </div>
          
          <div className="p-8 space-y-6">
            <section className="prose lg:prose-xl max-w-none text-gray-700 leading-relaxed">
              <p className="font-serif italic text-lg text-slate-500 mb-8 border-l-4 border-blue-500 pl-4">
                "Nahwu bukan sekadar tata bahasa, ia adalah kunci pembuka gerbang makna teks suci."
              </p>
              
              <h2 className="text-xl font-bold text-slate-800 border-b pb-2 mb-4">Pendahuluan</h2>
              <p>
                Ilmu nahwu merupakan disiplin utama dalam kajian bahasa Arab yang membahas sistem sintaksis 
                dan perubahan harakat akhir kata sesuai dengan kedudukannya dalam kalimat. Isim Tasniyah, 
                atau kata benda ganda, memiliki aturan unik dalam pembentukannya (tanda Alif dan Nun atau Ya dan Nun).
              </p>
              
              <p>
                Dalam modul ini, kita akan mengeksplorasi bagaimana Isim Tasniyah berperan dalam berbagai kondisi 
                I'rab, baik saat Marfu', Manshub, maupun Majrur. Diskusi mendalam diperlukan untuk menguasai 
                penerapan praktisnya dalam teks-teks klasik.
              </p>
            </section>

            <div className="pt-12 border-t border-gray-100 text-center space-y-4">
              <div className="max-w-xs mx-auto">
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Restricted Area</label>
                <input 
                  type="password" 
                  value={authCode}
                  onChange={(e) => setAuthCode(e.target.value)}
                  placeholder="Masukkan Kode Otentikasi"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-blue-500 outline-none text-center tracking-widest font-mono"
                  onKeyDown={(e) => e.key === 'Enter' && handleAuth()}
                />
                <button 
                  onClick={handleAuth}
                  className="mt-4 w-full bg-[#1a3a5f] text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-colors"
                >
                  Buka Akses Diskusi
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    </Layout>
  );
};

export default App;
