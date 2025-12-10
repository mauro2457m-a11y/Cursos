import React, { useState } from 'react';
import { Course } from '../types';
import { ChevronLeft, ChevronRight, Download, Menu, X, Book } from 'lucide-react';

interface BookReaderProps {
  course: Course;
  onReset: () => void;
}

// Simple internal Markdown component to avoid external dependency crashes
const SimpleMarkdown: React.FC<{ content: string }> = ({ content }) => {
  if (!content) return <span className="text-slate-400 italic">Conteúdo indisponível.</span>;

  const lines = content.split('\n');
  
  return (
    <div className="space-y-4 text-slate-800 leading-relaxed">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        
        // Headers
        if (trimmed.startsWith('### ')) {
          return <h3 key={index} className="text-xl font-bold text-brand-800 mt-6 mb-2 font-serif">{trimmed.substring(4)}</h3>;
        }
        if (trimmed.startsWith('## ')) {
          return <h2 key={index} className="text-2xl font-bold text-brand-900 mt-8 mb-4 font-serif">{trimmed.substring(3)}</h2>;
        }
        if (trimmed.startsWith('# ')) {
          return <h1 key={index} className="text-3xl font-bold text-brand-900 mt-10 mb-6 font-serif">{trimmed.substring(2)}</h1>;
        }
        
        // Lists
        if (trimmed.startsWith('- ')) {
            return (
                <div key={index} className="flex gap-2 ml-4 mb-2">
                    <span className="text-brand-500 font-bold">•</span>
                    <p dangerouslySetInnerHTML={{ __html: parseBold(trimmed.substring(2)) }}></p>
                </div>
            );
        }
        
        // Empty lines
        if (!trimmed) return <div key={index} className="h-2"></div>;
        
        // Paragraphs
        return (
            <p key={index} className="mb-2 text-lg text-slate-700" dangerouslySetInnerHTML={{ __html: parseBold(trimmed) }}></p>
        );
      })}
    </div>
  );
};

// Helper for bold text
const parseBold = (text: string) => {
    // Replace **text** with <strong>text</strong>
    return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
};

export const BookReader: React.FC<BookReaderProps> = ({ course, onReset }) => {
  const [activeChapterId, setActiveChapterId] = useState<number>(0); // 0 = Cover
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const activeChapter = course.chapters.find(c => c.id === activeChapterId);

  const handleNext = () => {
    if (activeChapterId < course.chapters.length) {
      setActiveChapterId(prev => prev + 1);
      window.scrollTo(0, 0);
    }
  };

  const handlePrev = () => {
    if (activeChapterId > 0) {
      setActiveChapterId(prev => prev - 1);
      window.scrollTo(0, 0);
    }
  };

  const handleDownload = () => {
    // Simple text export implementation
    let content = `# ${course.title}\n\n`;
    content += `## ${course.targetAudience}\n\n`;
    course.chapters.forEach(c => {
        content += `\n---\n\n# Capítulo ${c.id}: ${c.title}\n\n${c.content}\n`;
    });
    
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${course.title.replace(/\s+/g, '_')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Sidebar Navigation */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-80 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
            <div>
              <h2 className="font-bold text-slate-800 line-clamp-1" title={course.title}>{course.title}</h2>
              <p className="text-xs text-slate-500 uppercase tracking-wider mt-1">Índice</p>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 hover:bg-slate-200 rounded">
                <X size={20} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
            <button
              onClick={() => { setActiveChapterId(0); setSidebarOpen(false); }}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm transition-colors flex items-center gap-3 ${
                activeChapterId === 0 ? 'bg-brand-50 text-brand-700 font-medium' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Book size={16} />
              Capa & Introdução
            </button>
            
            <div className="my-2 border-t border-slate-100"></div>

            {course.chapters.map((chapter) => (
              <button
                key={chapter.id}
                onClick={() => { setActiveChapterId(chapter.id); setSidebarOpen(false); }}
                className={`w-full text-left px-4 py-3 rounded-lg text-sm transition-colors group ${
                  activeChapterId === chapter.id 
                    ? 'bg-brand-50 text-brand-700 font-medium' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className="flex gap-3">
                  <span className={`flex-shrink-0 w-6 h-6 flex items-center justify-center rounded text-xs ${
                     activeChapterId === chapter.id ? 'bg-brand-200' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {chapter.id}
                  </span>
                  <span className="line-clamp-2">{chapter.title}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="p-4 border-t border-slate-100 bg-slate-50">
             <button 
                onClick={onReset}
                className="w-full py-2 px-4 border border-slate-300 rounded-lg text-slate-600 text-sm hover:bg-white transition-colors"
             >
                Criar Novo Curso
             </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 h-full overflow-y-auto relative scroll-smooth bg-slate-50">
        {/* Mobile Header */}
        <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between lg:hidden">
            <button onClick={() => setSidebarOpen(true)} className="p-2 -ml-2 hover:bg-slate-100 rounded-lg text-slate-600">
                <Menu size={24} />
            </button>
            <span className="font-semibold text-slate-800 text-sm truncate max-w-[200px]">{course.title}</span>
            <div className="w-8"></div> {/* Spacer */}
        </div>

        {/* Content Container */}
        <div className="max-w-4xl mx-auto min-h-full bg-white shadow-sm my-0 lg:my-8 lg:rounded-2xl lg:border lg:border-slate-200 overflow-hidden flex flex-col">
            
            {/* Toolbar */}
            <div className="px-8 py-4 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-20">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">
                    {activeChapterId === 0 ? "Capa" : `Capítulo ${activeChapterId} de 10`}
                </span>
                <button 
                    onClick={handleDownload}
                    className="flex items-center gap-2 text-sm text-brand-600 hover:text-brand-700 font-medium transition-colors"
                    title="Baixar Markdown"
                >
                    <Download size={16} />
                    <span className="hidden sm:inline">Download</span>
                </button>
            </div>

            {/* Reading View */}
            <div className="flex-1 p-6 md:p-12 lg:p-16">
                {activeChapterId === 0 ? (
                    // Cover View
                    <div className="flex flex-col items-center animate-fade-in">
                        {course.coverImageBase64 && (
                            <div className="w-full max-w-sm aspect-[2/3] shadow-2xl rounded-lg overflow-hidden mb-10 transform hover:scale-[1.01] transition-transform duration-500">
                                <img src={course.coverImageBase64} alt="Cover" className="w-full h-full object-cover" />
                            </div>
                        )}
                        <h1 className="text-4xl md:text-6xl font-serif font-bold text-center text-slate-900 mb-6 leading-tight">
                            {course.title}
                        </h1>
                        <p className="text-xl text-slate-500 text-center max-w-2xl font-light mb-12">
                            {course.targetAudience}
                        </p>
                        
                        <button 
                            onClick={handleNext}
                            className="bg-brand-600 text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-brand-700 shadow-lg hover:shadow-brand-500/30 transition-all flex items-center gap-2"
                        >
                            Começar Leitura
                            <ChevronRight size={20} />
                        </button>
                    </div>
                ) : (
                    // Chapter View
                    <div className="animate-fade-in max-w-none prose prose-lg prose-slate prose-headings:font-serif prose-headings:font-bold prose-h1:text-4xl prose-p:leading-relaxed prose-li:text-slate-700">
                        {activeChapter ? (
                           <>
                             <div className="mb-10 pb-6 border-b border-slate-100">
                                <h1 className="text-brand-900 mb-4">{activeChapter.title}</h1>
                                <p className="text-xl text-slate-500 font-serif italic not-prose">{activeChapter.description}</p>
                             </div>
                             {/* Uses our safe custom renderer */}
                             <SimpleMarkdown content={activeChapter.content || "_Conteúdo não disponível._"} />
                           </>
                        ) : (
                            <div className="flex items-center justify-center h-64 text-slate-400">Capítulo não encontrado.</div>
                        )}
                    </div>
                )}
            </div>

            {/* Bottom Navigation */}
            <div className="border-t border-slate-100 p-6 flex justify-between items-center bg-slate-50">
                <button 
                    onClick={handlePrev}
                    disabled={activeChapterId === 0}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                        activeChapterId === 0 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-600 hover:bg-white hover:shadow-sm'
                    }`}
                >
                    <ChevronLeft size={20} />
                    <span className="hidden sm:inline">Anterior</span>
                </button>

                <div className="text-sm font-medium text-slate-400">
                   {activeChapterId} / {course.chapters.length}
                </div>

                <button 
                    onClick={handleNext}
                    disabled={activeChapterId === course.chapters.length}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                        activeChapterId === course.chapters.length ? 'text-slate-300 cursor-not-allowed' : 'text-slate-600 hover:bg-white hover:shadow-sm'
                    }`}
                >
                    <span className="hidden sm:inline">Próximo</span>
                    <ChevronRight size={20} />
                </button>
            </div>
        </div>
      </main>
    </div>
  );
};