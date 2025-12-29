import React, { useState } from 'react';
import axios from 'axios';

const NewChatButton = ({ className }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleNewChat = async () => {
    if (!confirm('Start a new chat? This will clear the current conversation.')) return;
    setError('');
    setLoading(true);
    try {
      await axios.delete('http://127.0.0.1:8000/api/reset/');
      // small delay to allow backend to process before reload
      setTimeout(() => window.location.reload(), 200);
    } catch (err) {
      console.error('Error starting new chat:', err);
      setError(err.response?.data?.message || 'Failed to start new chat');
      setLoading(false);
    }
  };

  return (
    <div className={className}>
      <button
        onClick={handleNewChat}
        disabled={loading}
        title="Start New Chat"
        className={`flex items-center justify-center gap-2 px-3 py-2 sm:px-4 sm:py-2 bg-yellow-500 text-black rounded-full shadow-md hover:bg-yellow-400 transition-all duration-200 cursor-pointer ${loading ? 'opacity-60 cursor-not-allowed' : ''} w-10 h-10 sm:w-auto sm:h-auto`}
      >
        {loading ? (
          <svg className="animate-spin h-4 w-4 flex-shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 flex-shrink-0">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        )}
        <span className="hidden sm:inline text-sm font-medium whitespace-nowrap">
          Start New Conversation
        </span>
      </button>

      {error && (
        <div className="mt-1 text-xs text-red-400">{error}</div>
      )}
    </div>
  );
};

export default NewChatButton;
