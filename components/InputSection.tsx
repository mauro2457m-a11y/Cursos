import React, { useState } from 'react';
import { BookOpen, Sparkles } from 'lucide-react';

interface InputSectionProps {
  onStart: (topic: string) => void;
  isGenerating: boolean;
}

export const InputSection: React.FC<InputSectionProps> = ({ onStart, isGenerating }) => {
  const [topic, setTopic] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      onStart(topic);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 animate-fade-in">
      <div className="text-center max-w-2xl mx-auto">
        <div className="bg-brand-100 p-4 rounded-full w-20 h-20 mx-auto flex items-center justify-center mb-6 text-brand-600">
          <BookOpen size={40} />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight">
          Crie seu Curso ou E-book com IA
        </h1>
        <p className="text-lg text-slate-600 mb-10 leading-relaxed">
          Transforme qualquer ideia em um material de aprendizado completo. 
          Nossa IA gera 10 capítulos detalhados e uma capa exclusiva para você em minutos.
        </p>

        <form onSubmit={handleSubmit} className="relative w-full max-w-lg mx-auto">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            disabled={isGenerating}
            placeholder="Sobre o que você quer ensinar? Ex: Marketing Digital, Jardinagem..."
            className="w-full px-6 py-5 text-lg rounded-2xl border-2 border-slate-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 outline-none transition-all shadow-lg placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={!topic.trim() || isGenerating}
            className={`absolute right-2 top-2 bottom-2 px-6 rounded-xl font-semibold text-white transition-all flex items-center gap-2
              ${!topic.trim() || isGenerating 
                ? 'bg-slate-300 cursor-not-allowed' 
                : 'bg-brand-600 hover:bg-brand-700 shadow-md hover:shadow-lg active:scale-95'
              }`}
          >
            {isGenerating ? (
              <span className="animate-pulse">Gerando...</span>
            ) : (
              <>
                <Sparkles size={18} />
                Gerar
              </>
            )}
          </button>
        </form>

        <div className="mt-8 flex gap-4 justify-center text-sm text-slate-500">
          <span className="flex items-center gap-1">✨ 10 Capítulos</span>
          <span className="flex items-center gap-1">🎨 Capa Exclusiva</span>
          <span className="flex items-center gap-1">📚 Formatação Completa</span>
        </div>
      </div>
    </div>
  );
};