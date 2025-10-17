import React from 'react';

interface HeaderProps {
    onReset: () => void;
    onDownload: () => void;
    isStoryGenerated: boolean;
}

const Header: React.FC<HeaderProps> = ({ onReset, onDownload, isStoryGenerated }) => {
    return (
        <header className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-gray-700">
            <div className="text-center sm:text-left">
                <h1 className="text-3xl font-bold text-white">TRUYỆN PRO <span className="text-sm font-normal text-purple-400">by CLUMSY</span></h1>
                <p className="text-gray-400">Trợ lý sáng tác truyện AI của bạn</p>
            </div>
            <div className="flex items-center gap-2 sm:gap-4 flex-wrap justify-center">
                <button onClick={onReset} className="text-sm bg-gray-700 hover:bg-gray-600 text-gray-300 font-semibold py-2 px-3 rounded-md transition">Làm mới</button>
                <button onClick={onDownload} disabled={!isStoryGenerated} className="text-sm bg-purple-600 hover:bg-purple-700 disabled:bg-purple-900 disabled:text-gray-400 text-white font-semibold py-2 px-3 rounded-md transition">Tải truyện</button>
            </div>
        </header>
    );
};

export default Header;