import { useState } from 'react';
import logo from './assets/logo.jpeg';
import Header from './components/Header';
import axios from 'axios';

export default function App() {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  // 🔸 Function to send message to API
  const handleSend = async () => {
    if (!message.trim()) return;

    const newUserMessage = {
      id: Date.now(),
      text: message.trim(),
      sender: 'user'
    };

    setMessages(prev => [...prev, newUserMessage]);
    const currentMessage = message.trim();
    setMessage('');
    setIsTyping(true);

    try {
      // 📨 API call
      const response = await axios.post('http://127.0.0.1:8000/api/chat/', 
        { message: currentMessage },
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      const data = response.data;

      // 🔹 Extract the response text (adjust key if your API returns something different)
      const botMessageText = data.reply || data.message || 'No response';

      const botResponse = {
        id: Date.now() + 1,
        text: botMessageText,
        sender: 'bot'
      };

      setMessages(prev => [...prev, botResponse]);
    } catch (error) {
      console.error('Error:', error);
      const errorResponse = {
        id: Date.now() + 2,
        text: `⚠️ Failed to connect to server: ${error.message}`,
        sender: 'bot'
      };
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleDownloadPDF = async () => {
    if (messages.length === 0) {
      alert('No messages to download');
      return;
    }
    
    try {
      const response = await axios.get('http://127.0.0.1:8000/api/export/', {
        responseType: 'blob',
        headers: {
          'Accept': '*/*',
          'Content-Type': 'application/json'
        }
      });

      // Create a blob from the PDF data
      const blob = new Blob([response.data], { type: 'application/pdf' });
      
      // Create a URL for the blob
      const url = window.URL.createObjectURL(blob);
      
      // Create a temporary link element
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const link = document.createElement('a');
      link.href = url;
      link.download = `chat-conversation-${timestamp}.pdf`;
      
      // Append to document, click, and remove
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up the URL
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      const errorMessage = error.response?.data?.message || 'Failed to download PDF. Please try again.';
      alert(errorMessage);
    }
  };

  const handleEmailShare = () => {
    if (messages.length === 0) {
      alert('No messages to share');
      return;
    }
    setShowEmailDialog(true);
  };

  const handleEmailSubmit = async (e) => {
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
    <div className="min-h-screen dark:bg-black bg-white flex flex-col transition-colors duration-200">
      <style jsx>{`
        @keyframes slowBounce {
          0%, 20%, 50%, 80%, 100% {
            transform: translateY(0);
          }
          40% {
            transform: translateY(-10px);
          }
          60% {
            transform: translateY(-5px);
          }
        }
        @keyframes glow {
          from {
            box-shadow: 0 0 5px rgba(255, 255, 255, 0.3);
          }
          to {
            box-shadow: 0 0 20px rgba(255, 255, 255, 0.6), 0 0 30px rgba(255, 255, 255, 0.4);
          }
        }
      `}</style>

      {/* Header */}
      <Header onDownloadPDF={handleDownloadPDF} onEmailShare={handleEmailShare} />

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col">
        <div className="flex-1 max-w-4xl mx-auto w-full px-2 sm:px-4 py-4 sm:py-8 overflow-y-auto">
          {messages.length === 0 && (
            <div className="text-white text-center mt-10 sm:mt-20">
              <div className="flex justify-center mb-6">
                <img
                  src={logo}
                  alt="ChatBot Logo"
                  className="h-16 w-16 sm:h-24 sm:w-24 rounded-full object-cover shadow-2xl"
                  style={{
                    animation: 'slowBounce 3s infinite, glow 2s ease-in-out infinite alternate'
                  }}
                />
              </div>
              <p className="text-gray-400 text-base sm:text-lg">
                How can I help you today?
              </p>
            </div>
          )}

          {/* Chat Messages */}
          <div className="space-y-3 sm:space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] sm:max-w-3xl px-3 sm:px-4 py-2 sm:py-3 rounded-2xl ${
                    msg.sender === 'user'
                      ? 'dark:bg-gray-800 bg-gray-200 dark:text-white text-black ml-auto'
                      : 'dark:bg-slate-900 bg-gray-100 dark:text-white text-black'
                  }`}
                >
                  <p className="whitespace-pre-wrap text-sm sm:text-base">{msg.text}</p>
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-slate-900 text-white px-3 sm:px-4 py-2 sm:py-3 rounded-2xl">
                  <div className="flex items-center space-x-1">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Input Area */}
        <div className="border-t dark:border-gray-900 border-gray-200 dark:bg-black bg-white transition-colors duration-200">
          <div className="max-w-4xl mx-auto px-2 sm:px-4 py-3 sm:py-4">
            <div className="relative flex items-end gap-2 sm:gap-3">
              <div className="flex-1 relative">
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Message ChatBot..."
                  className="w-full dark:bg-slate-900 bg-gray-100 dark:text-white text-black rounded-2xl px-3 sm:px-4 py-3 pr-10 sm:pr-12 resize-none border dark:border-gray-800 border-gray-300 dark:focus:border-gray-700 focus:border-gray-400 focus:outline-none focus:ring-1 dark:focus:ring-gray-700 focus:ring-gray-400 dark:placeholder-gray-400 placeholder-gray-500 text-sm sm:text-base transition-colors duration-200"
                  rows={1}
                  style={{ minHeight: '44px', maxHeight: '150px' }}
                />

                {/* Send Button */}
                <button
                  onClick={handleSend}
                  disabled={!message.trim()}
                  className={`absolute right-1 sm:right-2 bottom-1 sm:bottom-2 p-1.5 sm:p-2 rounded-lg transition-all duration-200 ${
                    message.trim()
                      ? 'bg-yellow-500 text-black hover:bg-yellow-400'
                      : 'bg-gray-800 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-5 h-5"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 11L12 6l5 5m-5 7V7" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center mt-2 sm:mt-3">
              <p className="text-xs dark:text-gray-500 text-gray-600">
                ChatBot can make mistakes. Consider checking important information.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Status Message */}
      {status.message && (
        <div className={`fixed top-20 right-4 z-50 rounded-lg px-4 py-2 shadow-lg transition-all duration-300 ${
          status.type === 'success' ? 'bg-green-600' : 'bg-red-600'
        }`}>
          <p className="text-white text-sm">{status.message}</p>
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
            <form onSubmit={handleEmailSubmit} className="space-y-4">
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
    </div>
  );
}
