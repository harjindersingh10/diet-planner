
import React, { useState, useCallback, useRef } from 'react';
import { UserProfile, MealPlan, ChatMessage, AppState } from './types';
import { generateMealPlan, createChatSession } from './services/geminiService';
import ProfileForm from './components/ProfileForm';
import MealPlanDisplay from './components/MealPlanDisplay';
import Chatbot from './components/Chatbot';
import Header from './components/Header';
import LoadingSpinner from './components/common/LoadingSpinner';
import type { Chat } from '@google/genai';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('FORM');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState<string | null>(null);

  const chatRef = useRef<Chat | null>(null);

  const handleProfileSubmit = useCallback(async (profile: UserProfile) => {
    setAppState('LOADING');
    setError(null);
    setUserProfile(profile);

    try {
      const plan = await generateMealPlan(profile);
      setMealPlan(plan);

      const initialContext = `
        The user's profile is: ${JSON.stringify(profile)}.
        Their generated meal plan is: ${JSON.stringify(plan)}.
        You are a helpful nutrition assistant. Answer questions about this meal plan, suggest alternatives, and provide nutritional advice based on their profile and goals. Be friendly and encouraging.
      `;
      chatRef.current = createChatSession(initialContext);

      setChatMessages([{
        sender: 'bot',
        text: `Hi! I've created a personalized meal plan for you. Feel free to ask me anything about it, like "Can I swap the chicken for fish?" or "Why did you choose these foods?".`
      }]);
      setAppState('PLAN');
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(`Failed to generate your meal plan. Please check your inputs and try again. Error: ${errorMessage}`);
      setAppState('FORM');
    }
  }, []);

  const handleSendMessage = useCallback(async (message: string) => {
    if (!chatRef.current) return;

    setChatMessages(prev => [...prev, { sender: 'user', text: message }]);
    setAppState('BOT_THINKING');

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const response = await chatRef.current.sendMessage({ message });
        const botResponse = response.text;
        setChatMessages(prev => [...prev, { sender: 'bot', text: botResponse }]);
        setAppState('PLAN');
        return;
      } catch (e: any) {
        const errorStr = JSON.stringify(e);
        if (attempt === 3 || (!errorStr.includes('503') && !errorStr.includes('overloaded') && !errorStr.includes('UNAVAILABLE'))) {
          const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
          setChatMessages(prev => [...prev, { sender: 'bot', text: `Sorry, I encountered an error: ${errorMessage}` }]);
          break;
        }
        await new Promise(resolve => setTimeout(resolve, 2000 * attempt));
      }
    }
    setAppState('PLAN');
  }, []);
  
  const handleStartOver = () => {
    setAppState('FORM');
    setUserProfile(null);
    setMealPlan(null);
    setChatMessages([]);
    setError(null);
    chatRef.current = null;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6" role="alert">
            <p className="font-bold">Error</p>
            <p>{error}</p>
          </div>
        )}

        {appState === 'FORM' && <ProfileForm onSubmit={handleProfileSubmit} />}
        
        {appState === 'LOADING' && (
          <div className="flex flex-col items-center justify-center h-64">
            <LoadingSpinner />
            <p className="mt-4 text-lg">Crafting your perfect meal plan...</p>
          </div>
        )}

        {(appState === 'PLAN' || appState === 'BOT_THINKING') && mealPlan && userProfile && (
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="lg:w-3/5">
              <MealPlanDisplay mealPlan={mealPlan} onStartOver={handleStartOver}/>
            </div>
            <div className="lg:w-2/5">
              <Chatbot
                messages={chatMessages}
                onSendMessage={handleSendMessage}
                isThinking={appState === 'BOT_THINKING'}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
