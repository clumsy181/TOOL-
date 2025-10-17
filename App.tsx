import React, { useState, useCallback, useRef, useEffect } from 'react';
import { GENRES, WRITING_STYLES, ZaloIcon } from './constants';
import { Annotations, TitlesAndHashtags, StoryGenerationResult } from './types';
import * as geminiService from './services/geminiService';

import Header from './components/Header';
import Card from './components/Card';
import Loader from './components/Loader';
import Feedback from './components/Feedback';
import TemplateModal from './components/TemplateModal';

const App: React.FC = () => {
    const [storyIdea, setStoryIdea] = useState('');
    const [genres, setGenres] = useState<string[]>([]);
    const [style, setStyle] = useState(WRITING_STYLES[0]);
    const [wordCount, setWordCount] = useState('1000');
    const [characterDescription, setCharacterDescription] = useState('');
    const [characterBio, setCharacterBio] = useState('');
    const [characterProfile, setCharacterProfile] = useState('');
    const [generatedStory, setGeneratedStory] = useState('');
    const [annotations, setAnnotations] = useState<Annotations | null>(null);
    const [continuedStories, setContinuedStories] = useState<StoryGenerationResult[]>([]);
    const [titlesAndHashtags, setTitlesAndHashtags] = useState<TitlesAndHashtags | null>(null);
    const [isCopied, setIsCopied] = useState(false);

    const [isLoadingProfile, setIsLoadingProfile] = useState(false);
    const [isLoadingStory, setIsLoadingStory] = useState(false);
    const [isLoadingRewrite, setIsLoadingRewrite] = useState(false);
    const [isLoadingContinue, setIsLoadingContinue] = useState(false);
    const [isLoadingParagraph, setIsLoadingParagraph] = useState(false);
    const [isLoadingTitles, setIsLoadingTitles] = useState(false);
    const [isLoadingAiCharacter, setIsLoadingAiCharacter] = useState(false);

    const [characterProfileFeedback, setCharacterProfileFeedback] = useState<'up' | 'down' | null>(null);
    const [storyFeedback, setStoryFeedback] = useState<'up' | 'down' | null>(null);

    const [error, setError] = useState<string | null>(null);
    const [selectedText, setSelectedText] = useState('');

    const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);

    const storyOutputRef = useRef<HTMLTextAreaElement>(null);

    // Effect to load session data from localStorage on initial render
    useEffect(() => {
        // Load session data
        const savedSession = localStorage.getItem('truyenProSession');
        if (savedSession) {
            try {
                const sessionData = JSON.parse(savedSession);
                setStoryIdea(sessionData.storyIdea || '');
                setGenres(sessionData.genres || []);
                setStyle(sessionData.style || WRITING_STYLES[0]);
                setWordCount(sessionData.wordCount || '1000');
                setCharacterDescription(sessionData.characterDescription || '');
                setCharacterBio(sessionData.characterBio || '');
                setGeneratedStory(sessionData.generatedStory || '');
                setAnnotations(sessionData.annotations || null);
                setContinuedStories(sessionData.continuedStories || []);
            } catch (e) {
                console.error('Failed to load session from localStorage', e);
                localStorage.removeItem('truyenProSession'); // Clear corrupted data
            }
        }
    }, []);

    // Effect to save session data to localStorage whenever inputs change
    useEffect(() => {
        const sessionData = {
            storyIdea,
            genres,
            style,
            wordCount,
            characterDescription,
            characterBio,
            generatedStory,
            annotations,
            continuedStories,
        };
        localStorage.setItem('truyenProSession', JSON.stringify(sessionData));
    }, [storyIdea, genres, style, wordCount, characterDescription, characterBio, generatedStory, annotations, continuedStories]);
    
    const handleGenreToggle = (genre: string) => {
        setGenres(prev => 
            prev.includes(genre) 
                ? prev.filter(g => g !== genre)
                : [...prev, genre]
        );
    };

    const handleReset = () => {
        setStoryIdea('');
        setGenres([]);
        setStyle(WRITING_STYLES[0]);
        setWordCount('1000');
        setCharacterDescription('');
        setCharacterBio('');
        setCharacterProfile('');
        setGeneratedStory('');
        setAnnotations(null);
        setContinuedStories([]);
        setTitlesAndHashtags(null);
        setError(null);
        setSelectedText('');
        setCharacterProfileFeedback(null);
        setStoryFeedback(null);
        localStorage.removeItem('truyenProSession');
    };
    
    const handleDownloadStory = useCallback(() => {
        const fullStory = [generatedStory, ...continuedStories.map(cs => cs.story)].join('\n\n---\n\n');
        if (!fullStory) {
            alert('Chưa có tác phẩm để tải xuống.');
            return;
        }
        const blob = new Blob([fullStory], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        const filename = titlesAndHashtags?.titles?.[0]?.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'tac_pham_tu_truyen_pro';
        link.download = `${filename}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, [generatedStory, continuedStories, titlesAndHashtags]);

     const handleCopyStory = useCallback((content: string) => {
        if (!content) return;
        navigator.clipboard.writeText(content).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2500);
        }, (err) => {
            setError('Không thể sao chép nội dung: ' + err);
        });
    }, [setIsCopied, setError]);

    const handleGenerateCharacterByAI = useCallback(async () => {
        setError(null);

        if (!storyIdea) {
            setError('Vui lòng nhập ý tưởng truyện ở mục 1 trước.');
            return;
        }
        setIsLoadingAiCharacter(true);
        setError(null);
        try {
            // FIX: Removed apiKey from service call.
            const description = await geminiService.generateCharacterDescriptionFromIdea(storyIdea, genres, style);
            setCharacterDescription(description);
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setIsLoadingAiCharacter(false);
        }
    }, [storyIdea, genres, style, setCharacterDescription, setIsLoadingAiCharacter, setError]);

    const handleGenerateProfile = useCallback(async () => {
        setError(null);

        if (!characterDescription) {
            setError('Vui lòng nhập mô tả nhân vật.');
            return;
        }
        setIsLoadingProfile(true);
        setError(null);
        setCharacterProfileFeedback(null);
        try {
            // FIX: Removed apiKey from service call.
            const profile = await geminiService.generateCharacterProfile(characterDescription, characterBio);
            setCharacterProfile(profile.trim());
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setIsLoadingProfile(false);
        }
    }, [characterDescription, characterBio, setCharacterProfile, setIsLoadingProfile, setCharacterProfileFeedback, setError]);
    
    const handleGenerateStory = useCallback(async (isRewrite = false) => {
        setError(null);

        if (!storyIdea) {
            setError('Vui lòng nhập ý tưởng trước khi viết truyện.');
            return;
        }
        if (genres.length === 0) {
            setError('Vui lòng chọn ít nhất một thể loại truyện.');
            return;
        }
        if (isRewrite) {
             setIsLoadingRewrite(true);
        } else {
            setIsLoadingStory(true);
        }
        setError(null);
        setAnnotations(null);
        setContinuedStories([]); // Reset continued stories on new generation
        setTitlesAndHashtags(null);
        setStoryFeedback(null);
        try {
            // FIX: Removed apiKey from service call.
            const result = await geminiService.generateStory({
                idea: storyIdea,
                genre: genres,
                style,
                wordCount: parseInt(wordCount, 10),
                characterProfile,
                characterDescription
            });
            setGeneratedStory(result.story);
            setAnnotations(result.annotations);
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
            setGeneratedStory('');
            setAnnotations(null);
        } finally {
            if (isRewrite) {
                setIsLoadingRewrite(false);
            } else {
                setIsLoadingStory(false);
            }
        }
    }, [storyIdea, genres, style, wordCount, characterProfile, characterDescription, setGeneratedStory, setAnnotations, setIsLoadingStory, setIsLoadingRewrite, setTitlesAndHashtags, setStoryFeedback, setError]);

    const handleContinueStory = useCallback(async () => {
        setError(null);

        const fullStoryContext = [generatedStory, ...continuedStories.map(cs => cs.story)].join('\n\n');
        if (!fullStoryContext) {
            setError('Chưa có truyện để viết tiếp.');
            return;
        }
        setIsLoadingContinue(true);
        try {
            // FIX: Removed apiKey from service call.
            const newPart = await geminiService.continueStory(fullStoryContext, {
                idea: storyIdea,
                genre: genres,
                style,
                wordCount: parseInt(wordCount, 10),
                characterProfile,
                characterDescription
            });
            setContinuedStories(prev => [...prev, newPart]);
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setIsLoadingContinue(false);
        }
    }, [generatedStory, continuedStories, storyIdea, genres, style, wordCount, characterProfile, characterDescription, setContinuedStories, setIsLoadingContinue, setError]);

    const handleRewriteParagraph = useCallback(async () => {
        setError(null);
        
        if (!selectedText) {
            setError('Vui lòng bôi đen một đoạn văn để viết lại.');
            return;
        }
        if (!generatedStory) {
            setError('Không có truyện để viết lại đoạn văn.');
            return;
        }
        setIsLoadingParagraph(true);
        setError(null);
        try {
            // FIX: Removed apiKey from service call.
            const rewritten = await geminiService.rewriteParagraph(selectedText, generatedStory);
            setGeneratedStory(generatedStory.replace(selectedText, `**${rewritten}**`));
            setSelectedText('');
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setIsLoadingParagraph(false);
        }
    }, [selectedText, generatedStory, setGeneratedStory, setSelectedText, setIsLoadingParagraph, setError]);

    const handleGenerateTitles = useCallback(async () => {
        setError(null);

        const fullStory = [generatedStory, ...continuedStories.map(cs => cs.story)].join('\n\n');
        if (!fullStory) {
            setError('Vui lòng viết truyện trước khi tạo tiêu đề.');
            return;
        }
        setIsLoadingTitles(true);
        setError(null);
        try {
            // FIX: Removed apiKey from service call.
            const result = await geminiService.generateTitlesAndHashtags(fullStory);
            setTitlesAndHashtags(result);
        // FIX: Corrected catch block syntax from `catch(e) =>` to `catch(e)`.
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setIsLoadingTitles(false);
        }
    }, [generatedStory, continuedStories, setTitlesAndHashtags, setIsLoadingTitles, setError]);

    const handleTextSelection = () => {
        const textarea = storyOutputRef.current;
        if (textarea) {
            const selection = textarea.value.substring(textarea.selectionStart, textarea.selectionEnd);
            setSelectedText(selection.trim());
        }
    };

    const handleCharacterFeedback = (feedback: 'up' | 'down') => {
        setCharacterProfileFeedback(prev => (prev === feedback ? null : feedback));
    };

    const handleStoryFeedback = (feedback: 'up' | 'down') => {
        setStoryFeedback(prev => (prev === feedback ? null : feedback));
    };

    const handleSelectTemplate = (template: string) => {
        setStoryIdea(template);
    };
    
    const isWritingInProgress = isLoadingStory || isLoadingRewrite || isLoadingContinue || isLoadingParagraph;
    
    const renderStoryFooter = (content: string, isLastPart: boolean) => (
        <div className="flex items-center justify-between mt-2 pt-3 border-t border-gray-700">
             {content && (
                <Feedback
                    currentFeedback={storyFeedback}
                    onFeedback={handleStoryFeedback}
                />
             )}
            <div className="flex items-center gap-2">
              {content && (
                    <button 
                        onClick={() => handleCopyStory(content)} 
                        className="text-sm bg-gray-700 hover:bg-gray-600 text-gray-300 font-semibold py-2 px-4 rounded-md transition"
                    >
                        {isCopied ? '✅ Đã sao chép!' : 'Sao chép'}
                    </button>
                )}
                {isLastPart && generatedStory && (
                    <button onClick={handleContinueStory} disabled={isWritingInProgress} className="flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-900 disabled:text-gray-400 text-white font-semibold py-2 px-3 rounded-md transition text-sm">
                        {isLoadingContinue ? <><Loader /> Đang viết...</> : 'Viết tiếp'}
                    </button>
                )}
            </div>
         </div>
    );

    return (
        <div className="min-h-screen font-sans p-4 sm:p-6 lg:p-8 transition-colors duration-300">
            <Header 
                onReset={handleReset} 
                onDownload={handleDownloadStory}
                isStoryGenerated={!!generatedStory}
            />
             {error && <div className="p-4 my-4 bg-red-900/50 border border-red-700 text-red-300 rounded-md cursor-pointer" role="alert" onClick={() => setError(null)}>{error}</div>}
            <main className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column: Inputs */}
                <div className="flex flex-col gap-6">
                    {/* FIX: Removed API Key configuration card to adhere to guidelines. */}
                    <div className="flex flex-col gap-6">
                        <Card title="1. Nhập liệu ban đầu">
                            <div className="space-y-4">
                                <div className="flex justify-end">
                                     <button
                                        onClick={() => setIsTemplateModalOpen(true)}
                                        className="text-sm flex items-center gap-1 text-purple-400 hover:text-purple-300 transition"
                                    >
                                        ✨ Dùng mẫu ý tưởng
                                    </button>
                                </div>
                                <textarea
                                    value={storyIdea}
                                    onChange={(e) => setStoryIdea(e.target.value)}
                                    placeholder="Ví dụ: Một thám tử ở Sài Gòn năm 2077 truy tìm một hacker có khả năng xâm nhập vào ký ức..."
                                    className="w-full h-32 p-3 bg-gray-800 border border-gray-700 rounded-md focus:ring-2 focus:ring-purple-500 transition"
                                />
                                 <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Thể loại (chọn một hoặc nhiều)</label>
                                    <div className="flex flex-wrap gap-2">
                                        {GENRES.map(g => (
                                            <button 
                                                key={g} 
                                                onClick={() => handleGenreToggle(g)}
                                                className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                                                    genres.includes(g) 
                                                        ? 'bg-purple-600 text-white border-purple-600' 
                                                        : 'bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600'
                                                }`}
                                            >
                                                {g}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                   
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-1">Phong cách</label>
                                        <select value={style} onChange={(e) => setStyle(e.target.value)} className="w-full p-2 bg-gray-800 border border-gray-700 rounded-md focus:ring-2 focus:ring-purple-500">
                                            {WRITING_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-1">Số chữ</label>
                                        <input type="number" value={wordCount} onChange={(e) => setWordCount(e.target.value)} className="w-full p-2 bg-gray-800 border border-gray-700 rounded-md focus:ring-2 focus:ring-purple-500" />
                                    </div>
                                </div>
                            </div>
                        </Card>
                        <Card title="2. Thiết kế nhân vật">
                            <div className="space-y-4">
                                <div className="flex justify-end">
                                    <button 
                                        onClick={handleGenerateCharacterByAI} 
                                        disabled={isLoadingAiCharacter || !storyIdea}
                                        className="text-sm flex items-center gap-1 text-purple-400 hover:text-purple-300 disabled:text-gray-500 disabled:cursor-not-allowed transition"
                                    >
                                        {isLoadingAiCharacter ? <><Loader /> Đang nghĩ...</> : '✨ Tạo bằng AI'}
                                    </button>
                                </div>
                                <textarea
                                    value={characterDescription}
                                    onChange={(e) => setCharacterDescription(e.target.value)}
                                    placeholder="Ví dụ: Tên Lâm, một hacker trẻ tuổi với mái tóc nhuộm bạc, tính cách nổi loạn nhưng có trái tim nhân hậu..."
                                    className="w-full h-32 p-3 bg-gray-800 border border-gray-700 rounded-md focus:ring-2 focus:ring-purple-500 transition"
                                />
                                 <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Tiểu sử nhân vật</label>
                                    <textarea
                                        value={characterBio}
                                        onChange={(e) => setCharacterBio(e.target.value)}
                                        placeholder="Ví dụ: Mồ côi từ nhỏ, lớn lên ở cô nhi viện, từng bị bạn bè phản bội nên sống khép kín. Bắt đầu học hack để tìm lại thông tin về cha mẹ mình..."
                                        className="w-full h-24 p-3 bg-gray-800 border border-gray-700 rounded-md focus:ring-2 focus:ring-purple-500 transition"
                                    />
                                </div>
                                <button onClick={handleGenerateProfile} disabled={isLoadingProfile || !characterDescription} className="w-full flex justify-center items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-900 disabled:text-gray-400 text-white font-bold py-2 px-4 rounded-md transition">
                                    {isLoadingProfile ? <><Loader /> Đang tạo...</> : (characterProfile ? 'Tạo lại hồ sơ' : 'Tạo hồ sơ nhân vật')}
                                </button>
                                {characterProfile && (
                                    <div className="p-4 bg-gray-800/50 border border-gray-700 rounded-md mt-4">
                                        <div className="whitespace-pre-wrap text-base leading-relaxed">
                                            {characterProfile}
                                        </div>
                                        <Feedback
                                            currentFeedback={characterProfileFeedback}
                                            onFeedback={handleCharacterFeedback}
                                        />
                                    </div>
                                )}
                            </div>
                        </Card>
                         <Card title="3. Bắt đầu sáng tác">
                            <p className="text-gray-400 text-sm mb-4">
                                {characterProfile.trim() 
                                    ? "Bạn đã có hồ sơ nhân vật, hãy bắt đầu viết câu chuyện của bạn."
                                    : "Bạn có thể viết truyện ngay, AI sẽ tự tạo nhân vật dựa trên ý tưởng."
                                }
                            </p>
                             <button onClick={() => handleGenerateStory(false)} disabled={isLoadingStory || !storyIdea} className="w-full flex justify-center items-center gap-2 bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-900 disabled:text-gray-400 text-white font-bold py-3 px-4 rounded-md transition text-lg">
                                {isLoadingStory ? <><Loader /> Đang viết...</> : 'VIẾT TRUYỆN'}
                            </button>
                        </Card>
                    </div>
                </div>

                {/* Right Column: Outputs */}
                <div className="flex flex-col gap-6">
                   {generatedStory && (
                        <Card title="Tác phẩm" className="h-full flex flex-col">
                            <div className="flex items-center gap-2 mb-4 border-b border-gray-700 pb-4">
                               <button onClick={() => handleGenerateStory(true)} disabled={isWritingInProgress} className="flex-1 flex justify-center items-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-900 disabled:text-gray-400 text-white font-semibold py-2 px-3 rounded-md transition text-sm">
                                   {isLoadingRewrite ? <><Loader /> Đang viết lại...</> : 'Viết lại truyện'}
                               </button>
                               <button onClick={handleRewriteParagraph} disabled={isWritingInProgress || !selectedText} className="flex-1 flex justify-center items-center gap-2 bg-sky-600 hover:bg-sky-700 disabled:bg-sky-900 disabled:text-gray-400 text-white font-semibold py-2 px-3 rounded-md transition text-sm">
                                    {isLoadingParagraph ? <><Loader /> Đang xử lý...</> : 'Viết lại đoạn đã chọn'}
                                </button>
                            </div>
                            <textarea
                                ref={storyOutputRef}
                                value={generatedStory}
                                onChange={(e) => setGeneratedStory(e.target.value)}
                                onMouseUp={handleTextSelection}
                                placeholder="Câu chuyện của bạn sẽ xuất hiện ở đây..."
                                className="prose prose-lg prose-invert max-w-none flex-grow bg-transparent p-4 rounded-md min-h-[300px] whitespace-pre-wrap leading-loose overflow-y-auto w-full border-none focus:ring-0 resize-none"
                            />
                            {renderStoryFooter(generatedStory, continuedStories.length === 0)}
                        </Card>
                   )}

                    {annotations && (
                        <Card title="Chú thích (Phần chính)">
                            <div>
                                <h4 className="font-semibold text-purple-400 mb-2">Nhân vật phụ</h4>
                                <ul className="list-disc list-inside space-y-2 text-sm">
                                    {annotations.sideCharacters.map((char, index) => (
                                        <li key={index}><strong className="text-gray-200">{char.name}:</strong> <span className="text-gray-400">{char.role}</span></li>
                                    ))}
                                </ul>
                            </div>
                            <div className="mt-4">
                                <h4 className="font-semibold text-purple-400 mb-2">Thuật ngữ & Điểm đặc biệt</h4>
                                <ul className="list-disc list-inside space-y-2 text-sm">
                                    {annotations.terms.map((term, index) => (
                                        <li key={index}><strong className="text-gray-200">{term.term}:</strong> <span className="text-gray-400">{term.explanation}</span></li>
                                    ))}
                                </ul>
                            </div>
                        </Card>
                    )}

                    {continuedStories.map((part, index) => (
                        <React.Fragment key={index}>
                            <Card title={`Phần viết tiếp ${index + 1}`} className="flex flex-col">
                                <textarea
                                    readOnly
                                    value={part.story}
                                    className="prose prose-lg prose-invert max-w-none flex-grow bg-transparent p-4 rounded-md min-h-[200px] max-h-[400px] whitespace-pre-wrap leading-loose overflow-y-auto w-full border-none focus:ring-0 resize-none"
                                />
                                {renderStoryFooter(part.story, index === continuedStories.length - 1)}
                            </Card>
                             {part.annotations && (part.annotations.sideCharacters.length > 0 || part.annotations.terms.length > 0) && (
                                <Card title={`Chú thích (Phần ${index + 2})`}>
                                    {part.annotations.sideCharacters.length > 0 && (
                                        <div>
                                            <h4 className="font-semibold text-purple-400 mb-2">Nhân vật phụ</h4>
                                            <ul className="list-disc list-inside space-y-2 text-sm">
                                                {part.annotations.sideCharacters.map((char, charIndex) => (
                                                    <li key={charIndex}><strong className="text-gray-200">{char.name}:</strong> <span className="text-gray-400">{char.role}</span></li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                    {part.annotations.terms.length > 0 && (
                                        <div className="mt-4">
                                            <h4 className="font-semibold text-purple-400 mb-2">Thuật ngữ & Điểm đặc biệt</h4>
                                            <ul className="list-disc list-inside space-y-2 text-sm">
                                                {part.annotations.terms.map((term, termIndex) => (
                                                    <li key={termIndex}><strong className="text-gray-200">{term.term}:</strong> <span className="text-gray-400">{term.explanation}</span></li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </Card>
                            )}
                        </React.Fragment>
                    ))}


                    <Card title="Mở rộng">
                        <div className="flex gap-4">
                           <button onClick={handleGenerateTitles} disabled={isLoadingTitles || !generatedStory} className="flex-1 flex justify-center items-center gap-2 bg-fuchsia-600 hover:bg-fuchsia-700 disabled:bg-fuchsia-900 disabled:text-gray-400 text-white font-bold py-2 px-4 rounded-md transition">
                                {isLoadingTitles ? <><Loader /> Đang tạo...</> : 'Tạo Tiêu đề & Hashtag'}
                           </button>
                           {titlesAndHashtags && (
                                <button onClick={handleGenerateTitles} disabled={isLoadingTitles} className="flex-1 flex justify-center items-center gap-2 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-800 text-white font-bold py-2 px-4 rounded-md transition">
                                    Tạo lại
                                </button>
                           )}
                        </div>
                         {titlesAndHashtags && (
                            <div className="mt-4 space-y-4">
                                <div>
                                    <h4 className="font-semibold text-fuchsia-400 mb-2">Gợi ý tiêu đề</h4>
                                    <ul className="list-decimal list-inside text-sm">
                                        {titlesAndHashtags.titles.map((title, i) => <li key={i}>{title}</li>)}
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-fuchsia-400 mb-2">Hashtags cho TikTok</h4>
                                    <p className="text-sm font-mono bg-gray-800 p-2 rounded-md">{titlesAndHashtags.hashtags.join(' ')}</p>
                                </div>
                            </div>
                         )}
                    </Card>
                </div>
            </main>
             <footer className="text-center mt-8">
                <a 
                    href="https://zalo.me/0366131201" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-sm text-gray-500 hover:text-purple-400 transition-colors inline-flex items-center justify-center gap-2"
                >
                    <ZaloIcon />
                    <span>Liên hệ với CLUMSY</span>
                </a>
             </footer>
             <TemplateModal
                isOpen={isTemplateModalOpen}
                onClose={() => setIsTemplateModalOpen(false)}
                onSelectTemplate={handleSelectTemplate}
            />
        </div>
    );
};

export default App;