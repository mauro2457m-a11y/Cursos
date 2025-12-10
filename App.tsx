import React, { useState, useCallback } from 'react';
import { AppState, Course, GenerationStatus } from './types';
import { InputSection } from './components/InputSection';
import { LoadingView } from './components/LoadingView';
import { BookReader } from './components/BookReader';
import { generateCourseOutline, generateChapterContent, generateCoverImage } from './services/geminiService';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.INPUT);
  const [course, setCourse] = useState<Course | null>(null);
  const [status, setStatus] = useState<GenerationStatus>({ currentTask: '', progress: 0 });

  const handleStart = async (topic: string) => {
    try {
      setAppState(AppState.GENERATING_OUTLINE);
      setStatus({ currentTask: 'Projetando estrutura do curso...', progress: 5 });

      // 1. Generate Outline
      const outline = await generateCourseOutline(topic);
      
      const newCourse: Course = {
        topic,
        title: outline.title,
        targetAudience: outline.audience,
        coverImageBase64: null,
        chapters: outline.chapters.map(c => ({ ...c, content: null, isLoading: true }))
      };
      
      setCourse(newCourse);
      setAppState(AppState.GENERATING_CONTENT);
      setStatus({ currentTask: 'Estrutura aprovada. Iniciando produção...', progress: 15 });

      // Start asynchronous generation processes
      await generateFullContent(newCourse);

    } catch (error) {
      console.error("Critical error starting course generation:", error);
      alert("Ocorreu um erro ao iniciar a geração. Por favor, tente novamente.");
      setAppState(AppState.INPUT);
    }
  };

  const generateFullContent = async (currentCourse: Course) => {
    // 2. Generate Cover Image (Parallel)
    generateCoverImage(currentCourse.title, currentCourse.topic).then(img => {
      setCourse(prev => prev ? { ...prev, coverImageBase64: img } : null);
    });

    // 3. Generate Chapters (Sequential to manage rate limits and UX flow)
    let updatedChapters = [...currentCourse.chapters];
    const totalChapters = updatedChapters.length;
    
    // Base progress starts at 15%, Cover adds 5%, Chapters add remaining 80%
    const progressPerChapter = 80 / totalChapters;

    for (let i = 0; i < totalChapters; i++) {
        const chapter = updatedChapters[i];
        
        setStatus(prev => ({ 
            currentTask: `Escrevendo Capítulo ${chapter.id}: ${chapter.title}...`, 
            progress: 15 + (i * progressPerChapter) 
        }));

        try {
            const content = await generateChapterContent(currentCourse.title, chapter);
            
            setCourse(prev => {
                if (!prev) return null;
                const newChapters = [...prev.chapters];
                newChapters[i] = { ...newChapters[i], content, isLoading: false };
                return { ...prev, chapters: newChapters };
            });
        } catch (error) {
            console.error(`Error generating chapter ${chapter.id}:`, error);
            // Retry logic could go here, for now we set error text
            setCourse(prev => {
                if (!prev) return null;
                const newChapters = [...prev.chapters];
                newChapters[i] = { ...newChapters[i], content: "Erro ao gerar este capítulo. Tente recriar o curso.", isLoading: false };
                return { ...prev, chapters: newChapters };
            });
        }
    }

    setStatus({ currentTask: 'Finalizando formatação...', progress: 100 });
    setTimeout(() => {
        setAppState(AppState.FINISHED);
    }, 800);
  };

  const handleReset = useCallback(() => {
    setCourse(null);
    setAppState(AppState.INPUT);
    setStatus({ currentTask: '', progress: 0 });
  }, []);

  return (
    <div className="min-h-screen font-sans bg-slate-50 text-slate-900">
      {appState === AppState.INPUT && (
        <InputSection onStart={handleStart} isGenerating={false} />
      )}

      {(appState === AppState.GENERATING_OUTLINE || appState === AppState.GENERATING_CONTENT) && course && (
        <LoadingView 
            status={status} 
            chapters={course.chapters} 
            coverImage={course.coverImageBase64}
        />
      )}

      {appState === AppState.FINISHED && course && (
        <BookReader course={course} onReset={handleReset} />
      )}
    </div>
  );
};

export default App;