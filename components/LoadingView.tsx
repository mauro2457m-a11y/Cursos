import React from 'react';
import { Loader2, CheckCircle2, Circle } from 'lucide-react';
import { GenerationStatus, Chapter } from '../types';

interface LoadingViewProps {
  status: GenerationStatus;
  chapters: Chapter[];
  coverImage: string | null;
}

export const LoadingView: React.FC<LoadingViewProps> = ({ status, chapters, coverImage }) => {
  return (
    <div className="max-w-3xl mx-auto py-12 px-6">
      <div className="text-center mb-12">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Construindo seu material</h2>
        <p className="text-slate-500">{status.currentTask}</p>
        
        <div className="w-full bg-slate-200 rounded-full h-2.5 mt-6 mb-2">
          <div 
            className="bg-brand-600 h-2.5 rounded-full transition-all duration-500 ease-out" 
            style={{ width: `${status.progress}%` }}
          ></div>
        </div>
        <span className="text-xs font-mono text-slate-400">{Math.round(status.progress)}%</span>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-700 mb-4 flex items-center gap-2">
            <Loader2 className={`animate-spin text-brand-500 ${status.progress === 100 ? 'hidden' : 'block'}`} size={18} />
            Progresso dos Capítulos
          </h3>
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {chapters.length === 0 && (
              <div className="text-slate-400 italic text-sm">Aguardando estrutura...</div>
            )}
            {chapters.map((chapter) => (
              <div key={chapter.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                <div className="mt-1">
                  {chapter.content ? (
                    <CheckCircle2 size={18} className="text-green-500" />
                  ) : chapter.isLoading ? (
                    <Loader2 size={18} className="animate-spin text-brand-500" />
                  ) : (
                    <Circle size={18} className="text-slate-300" />
                  )}
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-800">
                    Capítulo {chapter.id}
                  </div>
                  <div className="text-xs text-slate-500 line-clamp-1">
                    {chapter.title}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center">
            <h3 className="font-semibold text-slate-700 mb-4 self-start">Capa do Livro</h3>
            {coverImage ? (
                <div className="relative w-full aspect-[2/3] rounded shadow-lg overflow-hidden group">
                    <img src={coverImage} alt="Generated Cover" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors"></div>
                </div>
            ) : (
                <div className="w-full aspect-[2/3] bg-slate-100 rounded border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 gap-2">
                    <Loader2 className="animate-spin" size={32} />
                    <span className="text-sm">Gerando arte...</span>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};