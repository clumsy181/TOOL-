import React from 'react';

interface FeedbackProps {
    currentFeedback: 'up' | 'down' | null;
    onFeedback: (feedback: 'up' | 'down') => void;
}

const Feedback: React.FC<FeedbackProps> = ({ currentFeedback, onFeedback }) => {
    return (
        <div className="flex items-center justify-end gap-2 mt-4 border-t border-gray-700 pt-3">
            <span className="text-xs text-gray-500">Đánh giá chất lượng:</span>
            <button
                onClick={() => onFeedback('up')}
                className={`p-1 rounded-full transition-colors ${
                    currentFeedback === 'up' ? 'bg-green-500/30 text-green-400' : 'text-gray-400 hover:bg-gray-700'
                }`}
                aria-label="Thumbs Up"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333V17a1 1 0 001 1h6.364a1 1 0 00.949-.684l2.15-6.451A1 1 0 0016.364 9H12V4.667a1 1 0 00-1-1-1.002 1.002 0 00-.732.322l-3.333 3.333A1 1 0 006 8v2.333z" />
                </svg>
            </button>
            <button
                onClick={() => onFeedback('down')}
                className={`p-1 rounded-full transition-colors ${
                    currentFeedback === 'down' ? 'bg-red-500/30 text-red-400' : 'text-gray-400 hover:bg-gray-700'
                }`}
                 aria-label="Thumbs Down"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M18 9.5a1.5 1.5 0 11-3 0v-6a1.5 1.5 0 013 0v6zM14 9.667V3a1 1 0 00-1-1h-6.364a1 1 0 00-.949.684l-2.15 6.451A1 1 0 003.636 11H8v4.333a1 1 0 001 1 1.002 1.002 0 00.732-.322l3.333-3.333A1 1 0 0014 12V9.667z" />
                </svg>
            </button>
        </div>
    );
};

export default Feedback;