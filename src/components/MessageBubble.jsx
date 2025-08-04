import React from 'react';

const MessageBubble = ({ message, isAdmin, isRateLimited, emailSent }) => {
    // Determine styling based on message type
    let bubbleStyle = '';
    let textStyle = '';
    
    if (isAdmin) {
        bubbleStyle = 'bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-br-none shadow-md';
        textStyle = 'text-blue-100';
    } else if (isRateLimited) {
        bubbleStyle = 'bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 rounded-bl-none shadow-sm border-l-4 border-yellow-500';
        textStyle = 'text-yellow-600';
    } else if (emailSent === true) {
        bubbleStyle = 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 rounded-bl-none shadow-sm border-l-4 border-green-500';
        textStyle = 'text-green-600';
    } else {
        bubbleStyle = 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 rounded-bl-none shadow-sm';
        textStyle = 'text-gray-500';
    }
    
    return (
        <div className={`flex ${isAdmin ? 'justify-end' : 'justify-start'} mb-4 animate-fade-in`}>
            <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg transition-all duration-200 ${bubbleStyle}`}>
                <p className="text-sm">{message}</p>
                <p className={`text-xs mt-1 ${textStyle}`}>
                    {new Date().toLocaleTimeString()}
                </p>
            </div>
        </div>
    );
};

export default MessageBubble;
