import React, { useState } from 'react';
import axios from 'axios';

const ConversationActions = ({ messages, onDownloadPDF }) => {
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const handleNewChat = async () => {
    try {
      await axios.delete('http://127.0.0.1:8000/api/reset/');
      window.location.reload(); // Refresh the page to start new chat
    } catch (error) {
      console.error('Error starting new chat:', error);
      setStatus({ 
        type: 'error', 
        message: error.response?.data?.message || 'Failed to start new chat'
      });
    }
  };
  // 🔹 Send messages to Django to download as a file
  const handleDownload = async () => {
    setStatus({ type: '', message: '' });
    try {
      const response = await axios.get('http://127.0.0.1:8000/api/export/', {
        responseType: 'blob'
      });

      // 📁 Handle file download
      const blob = new Blob([response.data], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      const timestamp = new Date().toISOString().replace(/[:]/g, '-').split('.')[0];
      link.href = url;
      link.setAttribute('download', `conversation-${timestamp}.txt`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      setStatus({ type: 'success', message: 'File downloaded successfully!' });
      setTimeout(() => setStatus({ type: '', message: '' }), 3000);
    } catch (error) {
      console.error('Download error:', error);
      setStatus({ 
        type: 'error', 
        message: error.response?.data?.message || 'Failed to download conversation'
      });
    }
  };

  // 🔹 Send messages to Django to trigger an email
  const handleEmail = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setStatus({ type: 'error', message: 'Please enter a valid email address' });
      return;
    }

    setSending(true);
    setStatus({ type: '', message: '' });
    
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/send-pdf/', {
        user_email: trimmedEmail
      });

      setStatus({ type: 'success', message: 'Email sent successfully!' });
      setShowEmailDialog(false);
      setEmail('');
      
      // Clear success message after 3 seconds
      setTimeout(() => setStatus({ type: '', message: '' }), 3000);
    } catch (error) {
      console.error('Email error:', error);
      setStatus({ 
        type: 'error', 
        message: error.response?.data?.message || 'Failed to send email. Please try again.'
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <div className="fixed bottom-20 right-8 sm:bottom-24 sm:right-12 md:right-16 lg:right-20 flex flex-col gap-3 z-40">
        {/* New Chat Button moved to Header for easier access */}

        {/* Share Button */}
        <button
          onClick={() => setShowActions(!showActions)}
          className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 bg-blue-600 text-white rounded-full shadow-md hover:bg-blue-700 transition-all duration-200"
          title="Share Options"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 sm:w-6 sm:h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
          </svg>
        </button>

        {/* Action buttons that appear when share icon is clicked */}
        <div className={`absolute bottom-12 sm:bottom-16 right-0 flex flex-col gap-2 sm:gap-3 transition-all duration-300 ${
          showActions ? 'opacity-100 transform translate-y-0' : 'opacity-0 transform translate-y-4 pointer-events-none'
        }`}>
          <button
            onClick={() => {
              setShowEmailDialog(true);
              setShowActions(false);
            }}
            className="flex items-center gap-2 bg-green-600 text-white px-3 py-2 sm:px-4 sm:py-2 rounded-full shadow-md hover:bg-green-700 transition-all duration-200 text-sm"
          >
            <span>📧</span>
            <span className="hidden sm:inline">Email</span>
          </button>
          <button
            onClick={() => {
              onDownloadPDF();
              setShowActions(false);
            }}
            className="flex items-center gap-2 bg-red-600 text-white px-3 py-2 sm:px-4 sm:py-2 rounded-full shadow-md hover:bg-red-700 transition-all duration-200 text-sm"
          >
            <span>📄</span>
            <span className="hidden sm:inline">PDF</span>
          </button>
        </div>
      </div>

      {/* Status Message */}
      {status.message && (
        <div className={`fixed bottom-32 sm:bottom-36 right-8 sm:right-12 md:right-16 lg:right-20 z-50 rounded-lg px-3 py-2 sm:px-4 sm:py-2 shadow-lg transition-all duration-300 text-sm ${
          status.type === 'success' ? 'bg-green-600' : 'bg-red-600'
        }`}>
          <p className="text-white">{status.message}</p>
        </div>
      )}

      {/* Email Dialog */}
      {showEmailDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-lg shadow-xl max-w-md w-full mx-4 relative">
            {/* Close button */}
            <button
              onClick={() => {
                setShowEmailDialog(false);
                setEmail('');
                setStatus({ type: '', message: '' });
              }}
              className="absolute top-2 right-2 text-gray-400 hover:text-white"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h3 className="text-white text-lg font-semibold mb-4">Send Conversation via Email</h3>
            <form onSubmit={handleEmail} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full px-4 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                  required
                />
              </div>

              {status.message && (
                <div className={`rounded-md p-3 ${
                  status.type === 'error' ? 'bg-red-900/50' : 'bg-green-900/50'
                }`}>
                  <p className="text-sm text-white">{status.message}</p>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowEmailDialog(false);
                    setEmail('');
                    setStatus({ type: '', message: '' });
                  }}
                  className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className={`px-4 py-2 bg-green-600 text-white rounded flex items-center gap-2
                    ${sending ? 'opacity-50 cursor-not-allowed' : 'hover:bg-green-700 transition-colors'}`}
                >
                  {sending ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <span>Send</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ConversationActions;
