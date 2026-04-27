// client/src/components/ChatBot.jsx
import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';
import useLocalStorage from '../hooks/useLocalStorage';

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hello! I am KrishiBot 🌱. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useLocalStorage('chatSessionId', crypto.randomUUID());
  const messagesEndRef = useRef(null);

  const quickReplies = [
    "Show me pumps",
    "Best deals",
    "Irrigation systems",
    "Track my order",
    "Delivery info",
    "Contact support"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const sendMessage = async (text) => {
    if (!text.trim()) return;

    const userMessage = { sender: 'user', text };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_CHATBOT_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          session_id: sessionId,
          history: messages.map(m => ({ role: m.sender === 'bot' ? 'assistant' : 'user', content: m.text }))
        }),
      });

      const data = await response.json();
      
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: data.reply,
          products: data.products || [],
          quickReplies: data.quick_replies || []
        }
      ]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: 'Sorry, I am having trouble connecting to the server. Please try again later.' }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 p-4 bg-green-600 text-white rounded-full shadow-lg hover:bg-green-700 transition-transform ${isOpen ? 'scale-0' : 'scale-100'} z-50`}
      >
        <MessageCircle className="w-6 h-6" />
      </button>

      <div className={`fixed bottom-6 right-6 w-full max-w-[400px] h-[500px] bg-gray-50 rounded-2xl shadow-2xl flex flex-col transition-all duration-300 origin-bottom-right z-50 overflow-hidden ${isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}`}>
        {/* Header */}
        <div className="bg-green-600 p-4 flex justify-between items-center text-white">
          <div className="flex items-center gap-2">
            <Bot className="w-6 h-6" />
            <div>
              <h3 className="font-bold">KrishiBot 🌱</h3>
              <div className="flex items-center gap-1 text-xs text-green-100">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                Online
              </div>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="hover:bg-green-700 p-1 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex gap-2 max-w-[85%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.sender === 'user' ? 'bg-green-100 text-green-600' : 'bg-white border text-green-600'}`}>
                  {msg.sender === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>
                <div>
                  <div className={`p-3 rounded-2xl text-sm ${msg.sender === 'user' ? 'bg-green-600 text-white rounded-tr-sm' : 'bg-white border rounded-tl-sm text-gray-800'}`}>
                    {msg.text}
                  </div>
                  
                  {/* Product Cards in Chat */}
                  {msg.products && msg.products.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {msg.products.map((p, i) => (
                        <div key={i} className="flex gap-2 bg-white p-2 rounded-lg border text-xs">
                          <img src={p.image || 'https://via.placeholder.com/50'} alt={p.name} className="w-12 h-12 object-cover rounded" />
                          <div className="flex-1">
                            <p className="font-semibold line-clamp-1">{p.name}</p>
                            <p className="text-green-600 font-bold">₹{p.price}</p>
                            <a href={`/products/${p.slug}`} className="text-blue-500 hover:underline">View</a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* Dynamic Quick Replies */}
                  {msg.quickReplies && msg.quickReplies.length > 0 && (
                     <div className="flex flex-wrap gap-2 mt-2">
                      {msg.quickReplies.map((qr, i) => (
                        <button
                          key={i}
                          onClick={() => sendMessage(qr)}
                          className="text-xs bg-white border border-green-200 text-green-700 px-3 py-1 rounded-full hover:bg-green-50 transition-colors"
                        >
                          {qr}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start gap-2">
               <div className="w-8 h-8 rounded-full bg-white border flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5 text-green-600" />
               </div>
               <div className="bg-white border p-4 rounded-2xl rounded-tl-sm flex gap-1 items-center">
                 <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                 <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                 <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Replies (Static) */}
        {messages.length === 1 && !isLoading && (
          <div className="px-4 pb-2 flex overflow-x-auto no-scrollbar gap-2">
            {quickReplies.map((qr, idx) => (
              <button
                key={idx}
                onClick={() => sendMessage(qr)}
                className="whitespace-nowrap text-xs bg-white border border-gray-200 px-3 py-1.5 rounded-full hover:border-green-400 hover:text-green-600 transition-colors"
              >
                {qr}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="p-3 bg-white border-t">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 bg-gray-100 rounded-full px-4 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center flex-shrink-0 hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              <Send className="w-4 h-4 ml-1" />
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default ChatBot;
