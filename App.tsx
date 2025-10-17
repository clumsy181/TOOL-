
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { GENRES, WRITING_STYLES, ZaloIcon } from './constants';
import { Annotations, TitlesAndHashtags } from './types';
import * as geminiService from './services/geminiService';

import Header from './components/Header';
import Card from './components/Card';
import Loader from './components/Loader';
import Feedback from './components/Feedback';
import { CheckCircleIcon, XCircleIcon } from './components/Icons';

type ApiKeyStatus = 'idle' | 'verifying' | 'valid' | 'invalid';

const App: React.FC = () => {
    const [apiKey, setApiKey] = useState('');
    const [apiKeyStatus, setApiKeyStatus] = useState<ApiKeyStatus>('idle');
    const [apiKeyError, setApiKeyError] = useState<string | null>(null);
    
    const [storyIdea, setStoryIdea] = useState('');
    const [genres, setGenres] = useState<string[]>([]);
    const [style, setStyle] = useState(WRITING_STYLES[0]);
    const [wordCount, setWordCount] = useState('1000');
    const [characterDescription, setCharacterDescription] = useState('');
    const [characterBio, setCharacterBio] = useState('');
    const [characterProfile, setCharacterProfile] = useState('');
    const [generatedStory, setGeneratedStory] = useState('');
    const [annotations, setAnnotations] = useState<Annotations | null>(null);
    const [titlesAndHashtags, setTitlesAndHashtags] = useState<TitlesAndHashtags | null>(null);
    const [isCopied, setIsCopied] = useState(false);

    const [isLoadingProfile, setIsLoadingProfile] = useState(false);
    const [isLoadingStory, setIsLoadingStory] = useState(false);
    const [isLoadingRewrite, setIsLoadingRewrite] = useState(false);
    const [isLoadingParagraph, setIsLoadingParagraph] = useState(false);
    const [isLoadingTitles, setIsLoadingTitles] = useState(false);
    const [isLoadingAiCharacter, setIsLoadingAiCharacter] = useState(false);

    const [characterProfileFeedback, setCharacterProfileFeedback] = useState<'up' | 'down' | null>(null);
    const [storyFeedback, setStoryFeedback] = useState<'up' | 'down' | null>(null);

    const [error, setError] = useState<string | null>(null);
    const [selectedText, setSelectedText] = useState('');

    const storyOutputRef = useRef<HTMLTextAreaElement>(null);

    // Effect to load API key and session data from localStorage on initial render
    useEffect(() => {
        // Load API Key
        const savedApiKey = localStorage.getItem('geminiApiKey');
        if (savedApiKey) {
            setApiKey(savedApiKey);
            setApiKeyStatus('valid');
        }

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
        };
        localStorage.setItem('truyenProSession', JSON.stringify(sessionData));
    }, [storyIdea, genres, style, wordCount, characterDescription, characterBio]);
    
    const handleGenreToggle = (genre: string) => {
        setGenres(prev => 
            prev.includes(genre) 
                ? prev.filter(g => g !== genre)
                : [...prev, genre]
        );
    };

    const handleVerifyApiKey = async () => {
        setApiKeyStatus('verifying');
        setApiKeyError(null);
        
        const result = await geminiService.verifyApiKey(apiKey);
        if (result.success) {
            setApiKeyStatus('valid');
            localStorage.setItem('geminiApiKey', apiKey);
        } else {
            setApiKeyStatus('invalid');
            setApiKeyError(result.error || "Đã xảy ra lỗi không xác định.");
            localStorage.removeItem('geminiApiKey');
        }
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
        setTitlesAndHashtags(null);
        setError(null);
        setSelectedText('');
        setCharacterProfileFeedback(null);
        setStoryFeedback(null);
        localStorage.removeItem('truyenProSession');
    };
    
    const handleDownloadStory = useCallback(() => {
        if (!generatedStory) {
            alert('Chưa có tác phẩm để tải xuống.');
            return;
        }
        const blob = new Blob([generatedStory], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        const filename = titlesAndHashtags?.titles?.[0]?.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'tac_pham_tu_truyen_pro';
        link.download = `${filename}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, [generatedStory, titlesAndHashtags]);

     const handleCopyStory = useCallback(() => {
        if (!generatedStory) return;
        navigator.clipboard.writeText(generatedStory).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2500);
        }, (err) => {
            setError('Không thể sao chép nội dung: ' + err);
        });
    }, [generatedStory, setIsCopied, setError]);

    const handleGenerateCharacterByAI = useCallback(async () => {
        if (apiKeyStatus !== 'valid') {
            setError('Vui lòng xác thực API Key của bạn để sử dụng tính năng này.');
            window.scrollTo(0, 0);
            return;
        }
        setError(null);

        if (!storyIdea) {
            setError('Vui lòng nhập ý tưởng truyện ở mục 1 trước.');
            return;
        }
        setIsLoadingAiCharacter(true);
        setError(null);
        try {
            const description = await geminiService.generateCharacterDescriptionFromIdea(apiKey, storyIdea, genres, style);
            setCharacterDescription(description);
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setIsLoadingAiCharacter(false);
        }
    }, [apiKey, apiKeyStatus, storyIdea, genres, style, setCharacterDescription, setIsLoadingAiCharacter, setError]);

    const handleGenerateProfile = useCallback(async () => {
        if (apiKeyStatus !== 'valid') {
            setError('Vui lòng xác thực API Key của bạn để sử dụng tính năng này.');
            window.scrollTo(0, 0);
            return;
        }
        setError(null);

        if (!characterDescription) {
            setError('Vui lòng nhập mô tả nhân vật.');
            return;
        }
        setIsLoadingProfile(true);
        setError(null);
        setCharacterProfileFeedback(null);
        try {
            const profile = await geminiService.generateCharacterProfile(apiKey, characterDescription, characterBio);
            setCharacterProfile(profile.trim());
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setIsLoadingProfile(false);
        }
    }, [apiKey, apiKeyStatus, characterDescription, characterBio, setCharacterProfile, setIsLoadingProfile, setCharacterProfileFeedback, setError]);
    
    const handleGenerateStory = useCallback(async (isRewrite = false) => {
        if (apiKeyStatus !== 'valid') {
            setError('Vui lòng xác thực API Key của bạn để sử dụng tính năng này.');
            window.scrollTo(0, 0);
            return;
        }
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
        setTitlesAndHashtags(null);
        setStoryFeedback(null);
        try {
            const result = await geminiService.generateStory(apiKey, {
                idea: storyIdea,
                genre: genres,
                style,
                wordCount: parseInt(wordCount, 10),
                characterProfile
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
    }, [apiKey, apiKeyStatus, storyIdea, genres, style, wordCount, characterProfile, setGeneratedStory, setAnnotations, setIsLoadingStory, setIsLoadingRewrite, setTitlesAndHashtags, setStoryFeedback, setError]);

    const handleRewriteParagraph = useCallback(async () => {
        if (apiKeyStatus !== 'valid') {
            setError('Vui lòng xác thực API Key của bạn để sử dụng tính năng này.');
            window.scrollTo(0, 0);
            return;
        }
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
            const rewritten = await geminiService.rewriteParagraph(apiKey, selectedText, generatedStory);
            setGeneratedStory(generatedStory.replace(selectedText, `**${rewritten}**`));
            setSelectedText('');
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setIsLoadingParagraph(false);
        }
    }, [apiKey, apiKeyStatus, selectedText, generatedStory, setGeneratedStory, setSelectedText, setIsLoadingParagraph, setError]);

    const handleGenerateTitles = useCallback(async () => {
        if (apiKeyStatus !== 'valid') {
            setError('Vui lòng xác thực API Key của bạn để sử dụng tính năng này.');
            window.scrollTo(0, 0);
            return;
        }
        setError(null);

        if (!generatedStory) {
            setError('Vui lòng viết truyện trước khi tạo tiêu đề.');
            return;
        }
        setIsLoadingTitles(true);
        setError(null);
        try {
            const result = await geminiService.generateTitlesAndHashtags(apiKey, generatedStory);
            setTitlesAndHashtags(result);
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setIsLoadingTitles(false);
        }
    }, [apiKey, apiKeyStatus, generatedStory, setTitlesAndHashtags, setIsLoadingTitles, setError]);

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
    
    const isUiDisabled = apiKeyStatus !== 'valid';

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
                    <Card title="Cấu hình Gemini API Key">
                         <div className="space-y-3">
                            <p className="text-sm text-gray-400">
                                Để sử dụng ứng dụng, bạn cần cung cấp và xác thực API Key. Key sẽ được lưu trên trình duyệt của bạn.
                            </p>
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                                <input
                                    type="password"
                                    value={apiKey}
                                    onChange={(e) => {
                                        setApiKey(e.target.value);
                                        setApiKeyStatus('idle');
                                        setApiKeyError(null);
                                    }}
                                    placeholder="Dán API Key từ Google AI Studio của bạn vào đây..."
                                    className="flex-grow w-full p-3 bg-gray-800 border border-gray-700 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                                />
                                 <button onClick={handleVerifyApiKey} disabled={apiKeyStatus === 'verifying' || !apiKey} className="w-full sm:w-auto flex justify-center items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed disabled:text-gray-400 text-white font-bold py-3 px-4 rounded-md transition">
                                    {apiKeyStatus === 'verifying' && <Loader />}
                                    {apiKeyStatus === 'valid' ? 'Đã xác thực' : 'Xác thực & Lưu'}
                                </button>
                            </div>
                             {apiKeyStatus === 'valid' && (
                                <div className="flex items-center gap-2 text-green-400">
                                    <CheckCircleIcon />
                                    <span className="text-sm font-medium">Xác thực thành công. Bạn có thể bắt đầu sáng tác!</span>
                                </div>
                             )}
                             {apiKeyStatus === 'invalid' && apiKeyError && (
                                 <div className="flex items-center gap-2 text-red-400">
                                     <XCircleIcon />
                                     <span className="text-sm font-medium">{apiKeyError}</span>
                                 </div>
                             )}
                            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline text-sm inline-block">
                                Lấy API Key của bạn tại Google AI Studio
                            </a>
                        </div>
                    </Card>

                    <div className={`flex flex-col gap-6 transition-opacity duration-500 ${isUiDisabled ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
                        <Card title="1. Nhập liệu ban đầu">
                            <div className="space-y-4">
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
                <div className={`flex flex-col gap-6 transition-opacity duration-500 ${isUiDisabled ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
                    <Card title="Tác phẩm" className="h-full flex flex-col">
                        <div className="flex items-center gap-4 mb-4 border-b border-gray-700 pb-4">
                           <button onClick={() => handleGenerateStory(true)} disabled={isLoadingRewrite || !generatedStory} className="flex-1 flex justify-center items-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-900 disabled:text-gray-400 text-white font-semibold py-2 px-3 rounded-md transition text-sm">
                               {isLoadingRewrite ? <><Loader /> Đang viết lại...</> : 'Viết lại truyện'}
                           </button>
                           <button onClick={handleRewriteParagraph} disabled={isLoadingParagraph || !selectedText} className="flex-1 flex justify-center items-center gap-2 bg-sky-600 hover:bg-sky-700 disabled:bg-sky-900 disabled:text-gray-400 text-white font-semibold py-2 px-3 rounded-md transition text-sm">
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
                         <div className="flex items-center justify-between mt-2 pt-3 border-t border-gray-700">
                             {generatedStory && (
                                <Feedback
                                    currentFeedback={storyFeedback}
                                    onFeedback={handleStoryFeedback}
                                />
                             )}
                              {generatedStory && (
                                <button 
                                    onClick={handleCopyStory} 
                                    className="text-sm bg-gray-700 hover:bg-gray-600 text-gray-300 font-semibold py-2 px-4 rounded-md transition"
                                >
                                    {isCopied ? '✅ Đã sao chép!' : 'Sao chép nội dung'}
                                </button>
                            )}
                         </div>
                    </Card>

                    {annotations && (
                        <Card title="Chú thích">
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
        </div>
    );
};

export default App;
