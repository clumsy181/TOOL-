import React, { useState, useEffect } from 'react';
import { PROMPT_TEMPLATES, PromptTemplate } from '../promptTemplates';
import { XIcon } from './Icons';
import * as geminiService from '../services/geminiService';
import Loader from './Loader';
import { GENRES } from '../constants';

interface TemplateModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectTemplate: (template: string) => void;
}

const TemplateModal: React.FC<TemplateModalProps> = ({ isOpen, onClose, onSelectTemplate }) => {
    const [selectedTemplate, setSelectedTemplate] = useState<PromptTemplate | null>(PROMPT_TEMPLATES[0]);
    const [previewContent, setPreviewContent] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [generationGenre, setGenerationGenre] = useState<string>(GENRES[0]);

    useEffect(() => {
        if (isOpen) {
            if (selectedTemplate) {
                setPreviewContent(selectedTemplate.template);
            } else {
                setPreviewContent(''); // Clear preview for new generation mode
            }
            setError(null);
        }
    }, [selectedTemplate, isOpen]);

    if (!isOpen) return null;

    const handleSelect = () => {
        if(previewContent) {
            onSelectTemplate(previewContent);
            onClose();
        }
    };

    const handleGenerateVariation = async () => {
        if (!selectedTemplate) return;
        setIsLoading(true);
        setError(null);
        try {
            const newIdea = await geminiService.generateTemplateVariation(selectedTemplate.template);
            setPreviewContent(newIdea);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Không thể tạo ý tưởng mới.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleGenerateNewTemplate = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const newIdea = await geminiService.generateNewTemplate(generationGenre);
            setPreviewContent(newIdea);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Không thể tạo ý tưởng mới.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-80 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-xl w-full max-w-4xl h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center p-4 border-b border-gray-700">
                    <h2 className="text-xl font-bold text-white">Chọn hoặc tạo mẫu ý tưởng</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <XIcon />
                    </button>
                </div>
                <div className="flex-grow flex overflow-hidden">
                    {/* Left Panel: Template List */}
                    <div className="w-1/3 border-r border-gray-700 overflow-y-auto">
                        <ul className="p-2 space-y-1">
                             <li>
                                <button
                                    onClick={() => setSelectedTemplate(null)}
                                    className={`w-full text-left p-3 rounded-md text-sm font-semibold transition-colors ${
                                        selectedTemplate === null
                                            ? 'bg-purple-600 text-white'
                                            : 'text-gray-300 hover:bg-gray-700'
                                    }`}
                                >
                                    ✨ Tạo ý tưởng mới bằng AI
                                </button>
                            </li>
                            <hr className="border-gray-700 my-2" />
                            {PROMPT_TEMPLATES.map((template, index) => (
                                <li key={index}>
                                    <button
                                        onClick={() => setSelectedTemplate(template)}
                                        className={`w-full text-left p-3 rounded-md text-sm transition-colors ${
                                            selectedTemplate?.title === template.title
                                                ? 'bg-purple-600 text-white'
                                                : 'text-gray-300 hover:bg-gray-700'
                                        }`}
                                    >
                                        {template.title}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                    {/* Right Panel: Template Preview or Generator */}
                    <div className="w-2/3 p-6 flex flex-col overflow-y-auto">
                        {error && <div className="p-2 mb-2 bg-red-900/50 border border-red-700 text-red-300 rounded-md text-sm">{error}</div>}
                       
                        {selectedTemplate ? (
                            <>
                                <h3 className="text-lg font-semibold text-purple-400 mb-2">{selectedTemplate.title}</h3>
                                <div className="text-gray-300 whitespace-pre-wrap flex-grow bg-gray-900/50 p-4 rounded-md relative min-h-[150px]">
                                     {isLoading && (
                                        <div className="absolute inset-0 bg-gray-800/70 flex items-center justify-center rounded-md">
                                            <Loader />
                                        </div>
                                    )}
                                    {previewContent}
                                </div>
                            </>
                        ) : (
                             <>
                                <h3 className="text-lg font-semibold text-purple-400 mb-2">Tạo ý tưởng mới từ AI</h3>
                                <div className="flex items-center gap-3 mb-4">
                                     <label className="text-sm font-medium text-gray-400">Chọn thể loại:</label>
                                     <select value={generationGenre} onChange={(e) => setGenerationGenre(e.target.value)} className="flex-grow p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-purple-500 text-sm">
                                        {GENRES.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                                 <button 
                                    onClick={handleGenerateNewTemplate} 
                                    disabled={isLoading}
                                    className="w-full flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 disabled:bg-sky-900 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition mb-4"
                                >
                                    {isLoading ? <Loader /> : '🚀'}
                                    {isLoading ? 'Đang sáng tạo...' : 'Tạo ý tưởng'}
                                </button>
                                <div className="text-gray-300 whitespace-pre-wrap flex-grow bg-gray-900/50 p-4 rounded-md relative min-h-[200px]">
                                     {isLoading && (
                                        <div className="absolute inset-0 bg-gray-800/70 flex items-center justify-center rounded-md">
                                            <Loader />
                                        </div>
                                    )}
                                    {previewContent || <span className="text-gray-500">Ý tưởng mới của bạn sẽ xuất hiện ở đây...</span>}
                                </div>
                            </>
                        )}
                    </div>
                </div>
                <div className="p-4 border-t border-gray-700 flex justify-end gap-3 flex-wrap">
                    <button onClick={onClose} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md transition">
                        Đóng
                    </button>
                    {selectedTemplate && (
                        <button 
                            onClick={handleGenerateVariation} 
                            disabled={isLoading}
                            className="flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-900 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition"
                        >
                            {isLoading ? <Loader /> : '✨'}
                            {isLoading ? 'Đang nghĩ...' : 'Tạo biến thể'}
                        </button>
                    )}
                    <button 
                        onClick={handleSelect}
                        disabled={!previewContent}
                        className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-900 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition"
                    >
                        Sử dụng ý tưởng này
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TemplateModal;