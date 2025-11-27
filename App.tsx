import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ContentGenerator from './components/ContentGenerator';
import GrowthAdvisor from './components/GrowthAdvisor';
import Analytics from './components/Analytics';
import CompetitorAnalysis from './components/CompetitorAnalysis';
import Settings from './components/Settings';
import TrendTracker from './components/TrendTracker';
import GrowthPlanner from './components/GrowthPlanner';
import Login from './components/Login';
import type { View, ConnectionStatus, ScheduledPost, AnalyticsData, SocialPlatform, PersonalizationData, User, RealtimeAnalyticsInput } from './types';
import { generateSimulatedAnalytics } from './services/geminiService';
import { getUser } from './services/db';

export type Theme = 'light' | 'dark';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [connections, setConnections] = useState<ConnectionStatus>({});
  const [theme, setTheme] = useState<Theme>('dark');
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>([]);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      const currentUserJSON = localStorage.getItem('tpro_currentUser');
      if (currentUserJSON) {
        try {
          const storedUser = JSON.parse(currentUserJSON);
          const fullUser = await getUser(storedUser.email);
          if (fullUser) {
            setIsAuthenticated(true);
            setCurrentUser(fullUser);
          } else {
            localStorage.removeItem('tpro_currentUser');
          }
        } catch (error) {
          console.error("Failed to process user session", error);
          localStorage.removeItem('tpro_currentUser');
        }
      }
    };
    loadUser();
  }, []);
  
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };
  
  const addScheduledPost = (post: Omit<ScheduledPost, 'id'>) => {
    setScheduledPosts(prev => [...prev, { ...post, id: new Date().toISOString() }].sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime()));
  };
  
  const handleConnectSuccess = async (platform: SocialPlatform, username: string, data: PersonalizationData & RealtimeAnalyticsInput) => {
    setConnections(prev => ({ ...prev, [platform]: username }));
    
    setIsSyncing(true);
    setAnalyticsData(null);
    setActiveView('dashboard');
    
    const { niche, experience, followerTier, ...realMetrics } = data;
    const personalization = { niche, experience, followerTier };

    const generatedData = await generateSimulatedAnalytics(platform, username, personalization, realMetrics);
    if (typeof generatedData !== 'string') {
      setAnalyticsData(generatedData);
    }
    setIsSyncing(false);
  };

  const handleLoginSuccess = async (email: string) => {
    const user = await getUser(email);
    if (user) {
      localStorage.setItem('tpro_currentUser', JSON.stringify(user));
      setIsAuthenticated(true);
      setCurrentUser(user);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('tpro_currentUser');
    setIsAuthenticated(false);
    setCurrentUser(null);
    setActiveView('dashboard');
    setConnections({});
    setAnalyticsData(null);
    setScheduledPosts([]);
  };

  const handleUserUpdate = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    localStorage.setItem('tpro_currentUser', JSON.stringify(updatedUser));
  };

  const viewTitles: Record<View, string> = {
    'dashboard': 'Dashboard',
    'content-generator': 'Content AI',
    'trend-tracker': 'Trend Tracker',
    'growth-advisor': 'Growth Advisor',
    'growth-planner': 'Growth Planner',
    'analytics': 'Analytics',
    'competitor-analysis': 'Competitor Intel',
    'settings': 'Settings',
  };


  const renderContent = () => {
    if (isSyncing) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin-slow border-brand-primary"></div>
          <h2 className="mt-6 text-2xl font-bold text-light-text dark:text-white">Generating Personalized Analytics...</h2>
          <p className="mt-2 text-light-text-secondary dark:text-dark-text-secondary">
            Our AI is creating a realistic report based on your profile details.
          </p>
        </div>
      );
    }
    
    switch (activeView) {
      case 'dashboard':
        return <Dashboard setActiveView={setActiveView} scheduledPosts={scheduledPosts} analyticsData={analyticsData} currentUser={currentUser} connections={connections} />;
      case 'content-generator':
        return <ContentGenerator connections={connections} onSchedulePost={addScheduledPost} />;
      case 'trend-tracker':
        return <TrendTracker />;
      case 'growth-advisor':
        return <GrowthAdvisor />;
      case 'growth-planner':
        return <GrowthPlanner connections={connections} analyticsData={analyticsData} />;
      case 'analytics':
        return <Analytics connections={connections} setActiveView={setActiveView} analyticsData={analyticsData} />;
      case 'competitor-analysis':
        return <CompetitorAnalysis connections={connections} />;
      case 'settings':
        return <Settings connections={connections} setConnections={setConnections} onConnectSuccess={handleConnectSuccess} currentUser={currentUser} onUserUpdate={handleUserUpdate} />;
      default:
        return <Dashboard setActiveView={setActiveView} scheduledPosts={scheduledPosts} analyticsData={analyticsData} currentUser={currentUser} connections={connections}/>;
    }
  };

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex h-screen bg-light-bg dark:bg-dark-bg font-sans">
      <Sidebar 
        activeView={activeView} 
        setActiveView={setActiveView}
        theme={theme}
        toggleTheme={toggleTheme} 
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        onLogout={handleLogout}
        currentUser={currentUser}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
         <header className="lg:hidden flex items-center justify-between p-4 border-b border-light-border dark:border-dark-border bg-light-card dark:bg-dark-card flex-shrink-0 z-10">
          <button onClick={() => setIsSidebarOpen(true)} className="text-light-text dark:text-dark-text p-1">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"></path></svg>
          </button>
          <h1 className="text-xl font-bold">{viewTitles[activeView]}</h1>
          <div className="w-7"></div> {/* Spacer to balance the header */}
        </header>
        <main key={activeView} className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 animate-fade-in">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;