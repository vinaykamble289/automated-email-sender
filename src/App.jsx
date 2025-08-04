import { useState } from 'react'
import ChatBot from './components/ChatBot'
import PersonList from './components/PersonList'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState('chat')

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Personalized Email System
          </h1>
          <p className="text-gray-600">
            Admin interface for managing person data and sending personalized emails
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-lg shadow-lg p-1">
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-6 py-3 rounded-md font-medium transition-all duration-200 ${activeTab === 'chat'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                }`}
            >
              Chat Interface
            </button>
            <button
              onClick={() => setActiveTab('persons')}
              className={`px-6 py-3 rounded-md font-medium transition-all duration-200 ${activeTab === 'persons'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                }`}
            >
              Person Database
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="w-full">
          {activeTab === 'chat' ? (
            <div className="mb-8 transition-all duration-300">
              <ChatBot />
            </div>
          ) : (
            <div className="mb-8 transition-all duration-300">
              <PersonList />
            </div>
          )}
        </div>

      </div>
    </div>
  )
}

export default App
