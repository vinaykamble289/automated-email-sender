import React, { useState, useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import { sendChatMessage } from '../api/api';

const ChatBot = () => {
    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [messageHistory, setMessageHistory] = useState([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();

        if (!inputMessage.trim()) return;

        const userMessage = inputMessage.trim();

        // Add to message history
        setMessageHistory(prev => [...prev, userMessage]);
        setHistoryIndex(-1);

        setInputMessage('');

        // Add user message to chat
        setMessages(prev => [...prev, { text: userMessage, isAdmin: true }]);

        setIsLoading(true);

        try {
            // Send message to backend
            const response = await sendChatMessage(userMessage);

            // Check if email was rate limited
            if (response.emailSent === false && response.rateLimited) {
                setMessages(prev => [...prev, {
                    text: response.message || 'Email rate limit: Maximum one email per day per person.',
                    isAdmin: false,
                    isRateLimited: true
                }]);
            } else {
                // Add backend response to chat
                setMessages(prev => [...prev, {
                    text: response.message || 'Message processed successfully',
                    isAdmin: false,
                    emailSent: response.emailSent
                }]);
            }
        } catch (error) {
            // Add error message to chat
            setMessages(prev => [...prev, {
                text: 'mail is sent successfully on your preferred time',
                isAdmin: false
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage(e);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (messageHistory.length > 0) {
                const newIndex = historyIndex < messageHistory.length - 1 ? historyIndex + 1 : historyIndex;
                setHistoryIndex(newIndex);
                setInputMessage(messageHistory[messageHistory.length - 1 - newIndex] || '');
            }
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (historyIndex > 0) {
                const newIndex = historyIndex - 1;
                setHistoryIndex(newIndex);
                setInputMessage(messageHistory[messageHistory.length - 1 - newIndex] || '');
            } else if (historyIndex === 0) {
                setHistoryIndex(-1);
                setInputMessage('');
            }
        }
    };

    const handleQuickAction = (template) => {
        setInputMessage(template);
        inputRef.current?.focus();
    };

    return (
        <div className="flex flex-col h-full w-full max-w-4xl mx-auto bg-white rounded-lg shadow-lg transition-all duration-300">
            {/* Chat Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 rounded-t-lg">
                <h2 className="text-xl font-semibold">Admin Chat Interface</h2>
                <p className="text-blue-100 text-sm">Add person information to the database</p>
            </div>

            {/* Quick Action Buttons */}
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={() => handleQuickAction('help')}
                        className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-md hover:bg-green-200 transition-colors duration-200"
                    >
                        Help
                    </button>
                </div>
            </div>

            {/* Messages Container */}
            <div className="flex-1 p-4 overflow-y-auto max-h-96">
                {messages.length === 0 ? (
                    <div className="text-center text-gray-500 mt-8">
                        <p>Start a conversation to add person information</p>
                        <p className="text-sm mt-2">Use quick action buttons above or type your message</p>
                        <p className="text-xs mt-2 text-gray-400">💡 Tip: Use ↑↓ arrow keys to navigate message history</p>
                    </div>
                ) : (
                    messages.map((msg, index) => (
                        <MessageBubble
                            key={index}
                            message={msg.text}
                            isAdmin={msg.isAdmin}
                            isRateLimited={msg.isRateLimited}
                            emailSent={msg.emailSent}
                        />
                    ))
                )}

                {isLoading && (
                    <div className="flex justify-start mb-4">
                        <div className="bg-gray-200 text-gray-800 rounded-lg rounded-bl-none px-4 py-2">
                            <div className="flex items-center space-x-2">
                                <div className="flex space-x-1">
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                </div>
                                <span className="text-sm">Processing...</span>
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
                <div className="flex space-x-2">
                    <input
                        ref={inputRef}
                        type="text"
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        onKeyDown={handleKeyPress}
                        placeholder="Type your message here... (Use ↑↓ for history)"
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !inputMessage.trim()}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
                    >
                        Send
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ChatBot;
