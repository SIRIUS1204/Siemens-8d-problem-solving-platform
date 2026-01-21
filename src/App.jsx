import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import RootCauseAnalysis from './components/RootCauseAnalysis';
import Layout from './components/Layout';
// Removed unused imports from @siemens/ix-react since they are moved to Layout or unused


function App() {
    const [currentView, setCurrentView] = useState('dashboard');
    const [selectedProblem, setSelectedProblem] = useState(null);
    const [theme, setTheme] = useState('light');

    useEffect(() => {
        if (theme === 'dark') {
            document.body.classList.add('theme-dark');
            document.body.classList.add('theme-siemens-ix-dark'); // Restore official class for components
            document.body.classList.remove('theme-light');
        } else {
            document.body.classList.add('theme-light');
            document.body.classList.remove('theme-dark');
            document.body.classList.remove('theme-siemens-ix-dark');
        }
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
    };

    const handleProblemSelect = (problem) => {
        setSelectedProblem(problem);
        setCurrentView('analysis');
    };

    const handleBackToDashboard = () => {
        setSelectedProblem(null);
        setCurrentView('dashboard');
    };

    return (
        <Layout theme={theme} toggleTheme={toggleTheme}>
            {currentView === 'dashboard' && (
                <Dashboard onProblemSelect={handleProblemSelect} theme={theme} />
            )}

            {currentView === 'analysis' && selectedProblem && (
                <RootCauseAnalysis
                    problem={selectedProblem}
                    onBack={handleBackToDashboard}
                    theme={theme}
                />
            )}
        </Layout>
    );
}

export default App;
