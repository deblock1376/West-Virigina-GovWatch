import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import Controls from './components/Controls';
import TipSheetDisplay from './components/TipSheetDisplay';
import { generateTipSheet, TipSheet } from './services/geminiService';
import { WEST_VIRGINIA_MUNICIPALITIES } from './constants';

const App: React.FC = () => {
  const [selectedMunicipality, setSelectedMunicipality] = useState<string>(WEST_VIRGINIA_MUNICIPALITIES[0]);
  const [targetUrl, setTargetUrl] = useState<string>('');
  const [tipSheet, setTipSheet] = useState<TipSheet | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!selectedMunicipality) {
      setError("Please select a municipality first.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setTipSheet(null);

    try {
      const result = await generateTipSheet(selectedMunicipality, targetUrl);
      setTipSheet(result);
    } catch (err) {
      console.error(err);
      setError("Failed to generate tip sheet. Please check the console for more details.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedMunicipality, targetUrl]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="bg-slate-800/50 rounded-2xl shadow-2xl backdrop-blur-sm border border-slate-700">
          <div className="p-6 md:p-8">
            <Controls
              municipalities={WEST_VIRGINIA_MUNICIPALITIES}
              selectedMunicipality={selectedMunicipality}
              setSelectedMunicipality={setSelectedMunicipality}
              targetUrl={targetUrl}
              setTargetUrl={setTargetUrl}
              onGenerate={handleGenerate}
              isLoading={isLoading}
            />
            <div className="mt-8">
              <TipSheetDisplay
                municipality={selectedMunicipality}
                tipSheet={tipSheet}
                isLoading={isLoading}
                error={error}
              />
            </div>
          </div>
        </div>
      </main>
      <footer className="text-center py-4 text-slate-500 text-sm">
        <p>Powered by Gemini API. For informational purposes only.</p>
      </footer>
    </div>
  );
};

export default App;