import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { Navbar } from './components/Navbar';
import { LandingHero } from './components/LandingHero';
import { SearchPreferencesBar } from './components/SearchPreferencesBar';
import { NeighbourhoodList } from './components/NeighbourhoodList';
import { InteractiveMap } from './components/InteractiveMap';
import { NeighbourhoodDetailTabs } from './components/NeighbourhoodDetailTabs';
import { SearchFiltersModal } from './components/SearchFiltersModal';
import { CompareModal } from './components/CompareModal';
import { SavedModal } from './components/SavedModal';
import { PropertiesModal } from './components/PropertiesModal';
import { ExportReportModal } from './components/ExportReportModal';
import { InfoModals } from './components/InfoModals';
import { ConversationalAdvisor } from './components/ConversationalAdvisor';
import { RentVsBuyModal } from './components/RentVsBuyModal';
import { SINGAPORE_NEIGHBOURHOODS } from './data/singaporeData';
import { calculateNeighbourhoodScores, DEFAULT_QUERY } from './utils/recommendationEngine';
import { SearchQuery, NeighbourhoodScore, UserObjective } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'results'>('landing');
  const [query, setQuery] = useState<SearchQuery>(DEFAULT_QUERY);
  const [activeNeighbourhoodId, setActiveNeighbourhoodId] = useState<string>('tampines');
  const [savedIds, setSavedIds] = useState<string[]>(['tampines']);
  const [compareIds, setCompareIds] = useState<string[]>(['tampines', 'pasirris']);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Modals state
  const [isSearchFilterOpen, setIsSearchFilterOpen] = useState<boolean>(false);
  const [isCompareOpen, setIsCompareOpen] = useState<boolean>(false);
  const [isSavedOpen, setIsSavedOpen] = useState<boolean>(false);
  const [isPropertiesOpen, setIsPropertiesOpen] = useState<boolean>(false);
  const [isExportReportOpen, setIsExportReportOpen] = useState<boolean>(false);
  const [isRentVsBuyOpen, setIsRentVsBuyOpen] = useState<boolean>(false);
  const [infoModalType, setInfoModalType] = useState<'howItWorks' | 'dataSources' | 'about' | null>(null);

  // Compute recommendation scores dynamically
  const scores: NeighbourhoodScore[] = useMemo(() => {
    return calculateNeighbourhoodScores(query, SINGAPORE_NEIGHBOURHOODS);
  }, [query]);

  // Active score item
  const activeScoreItem = useMemo(() => {
    return scores.find((s) => s.neighbourhoodId === activeNeighbourhoodId) || scores[0];
  }, [scores, activeNeighbourhoodId]);

  // Handle Objective Switch directly
  const handleObjectiveChange = (newObjective: UserObjective) => {
    setQuery((prev) => {
      const updated = {
        ...prev,
        objective: newObjective,
      };
      const newScores = calculateNeighbourhoodScores(updated, SINGAPORE_NEIGHBOURHOODS);
      if (newScores.length > 0) {
        setActiveNeighbourhoodId(newScores[0].neighbourhoodId);
      }
      return updated;
    });
  };

  // Handle Search from Landing or Header
  const handleSearch = async (promptText: string, objectiveOverride?: UserObjective) => {
    setIsLoading(true);
    const chosenObjective = objectiveOverride || query.objective || 'general';
    try {
      const response = await fetch('/api/parse-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptText, objective: chosenObjective }),
      });

      if (response.ok) {
        const parsed = await response.json();
        
        // Construct updated query object
        const updatedQuery: SearchQuery = {
          objective: chosenObjective,
          rawPrompt: promptText,
          intent: parsed.intent || 'buy',
          propertyType: parsed.propertyType || 'condo',
          propertySubtype: 'all',
          budgetMax: parsed.budgetMax || 1800000,
          budgetMin: parsed.budgetMin || 1000000,
          bedrooms: parsed.bedrooms || 3,
          familyProfile: parsed.familyProfile || { adults: 2, children: 2, description: 'Family with kids' },
          workplaces: (parsed.workplaceIds || ['mbfc']).map((id: string) => {
            if (id === 'changi') return { id: 'changi', name: 'Changi Business Park', label: 'Changi', targetMinutes: 45 };
            if (id === 'onenorth') return { id: 'onenorth', name: 'One-North / Buona Vista', label: 'One-North', targetMinutes: 45 };
            if (id === 'jurong') return { id: 'jurong', name: 'Jurong Lake District', label: 'Jurong', targetMinutes: 45 };
            if (id === 'pdd') return { id: 'pdd', name: 'Punggol Digital District', label: 'Punggol', targetMinutes: 45 };
            if (id === 'woodlands') return { id: 'woodlands', name: 'Woodlands Regional Centre', label: 'Woodlands', targetMinutes: 45 };
            if (id === 'orchard') return { id: 'orchard', name: 'Orchard / Novena', label: 'Orchard', targetMinutes: 45 };
            return { id: 'mbfc', name: 'MBFC / Raffles Place (CBD)', label: 'MBFC', targetMinutes: 45 };
          }),
          priorities: parsed.priorities || {
            mrt: 'high',
            primarySchool: chosenObjective === 'p1_application' ? 'high' : 'high',
            schoolMaxDistKm: 1,
            hawkerFood: 'high',
            shoppingMall: 'high',
            parksGreenery: 'medium',
            quietness: 'medium',
            healthcare: 'medium',
          },
        };

        setQuery(updatedQuery);
        const newScores = calculateNeighbourhoodScores(updatedQuery, SINGAPORE_NEIGHBOURHOODS);
        if (newScores.length > 0) {
          setActiveNeighbourhoodId(newScores[0].neighbourhoodId);
        }
      }
    } catch (error) {
      console.error('Search parsing error:', error);
    } finally {
      setIsLoading(false);
      setCurrentView('results');
      // Confetti celebration
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch (e) {
        // ignore
      }
    }
  };

  // Toggle Save
  const handleToggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Toggle Compare
  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 4) {
        alert('You can compare up to 4 neighbourhoods at a time.');
        return prev;
      }
      return [...prev, id];
    });
  };

  const savedNeighbourhoods = useMemo(() => {
    return SINGAPORE_NEIGHBOURHOODS.filter((n) => savedIds.includes(n.id));
  }, [savedIds]);

  const compareNeighbourhoods = useMemo(() => {
    return SINGAPORE_NEIGHBOURHOODS.filter((n) => compareIds.includes(n.id));
  }, [compareIds]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans flex flex-col antialiased selection:bg-blue-100 selection:text-blue-900">
      {/* Universal Clean Minimalism Header */}
      <Navbar
        currentView={currentView}
        onNavigateHome={() => setCurrentView('landing')}
        onOpenSearch={() => setIsSearchFilterOpen(true)}
        onOpenSaved={() => setIsSavedOpen(true)}
        onOpenCompare={() => setIsCompareOpen(true)}
        onOpenHowItWorks={() => setInfoModalType('howItWorks')}
        onOpenDataSources={() => setInfoModalType('dataSources')}
        onOpenAbout={() => setInfoModalType('about')}
        savedCount={savedIds.length}
        compareCount={compareIds.length}
      />

      {/* Main Content Area */}
      {currentView === 'landing' ? (
        <LandingHero
          onSearch={handleSearch}
          isLoading={isLoading}
          onOpenAdvancedFilter={() => setIsSearchFilterOpen(true)}
        />
      ) : (
        <div className="flex-1 flex flex-col">
          {/* Search Preferences Summary Bar */}
          <SearchPreferencesBar
            query={query}
            onEditSearch={() => setIsSearchFilterOpen(true)}
            onObjectiveChange={handleObjectiveChange}
            resultCount={scores.length}
          />

          {/* Results Main Grid */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full flex-1">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Top Ranked Neighbourhoods List (4 cols) */}
              <div className="lg:col-span-4 space-y-4">
                <NeighbourhoodList
                  scoreItems={scores}
                  activeId={activeNeighbourhoodId}
                  onSelect={(id) => setActiveNeighbourhoodId(id)}
                  savedIds={savedIds}
                  compareIds={compareIds}
                  onToggleSave={handleToggleSave}
                  onToggleCompare={handleToggleCompare}
                />
              </div>

              {/* Right Column: Interactive Map & Deep Details (8 cols) */}
              <div className="lg:col-span-8 space-y-5">
                {/* AI Conversational Advisor Card */}
                <ConversationalAdvisor
                  currentQuery={query}
                  onQueryRefined={(updatedQ) => {
                    setQuery(updatedQ);
                    const newScores = calculateNeighbourhoodScores(updatedQ, SINGAPORE_NEIGHBOURHOODS);
                    if (newScores.length > 0) {
                      setActiveNeighbourhoodId(newScores[0].neighbourhoodId);
                    }
                  }}
                  onOpenRentVsBuy={() => setIsRentVsBuyOpen(true)}
                />

                {/* Interactive Singapore SVG Map with Active Boundary Glow & Filterable POIs */}
                <InteractiveMap
                  activeNeighbourhood={activeScoreItem.neighbourhood}
                  allNeighbourhoods={SINGAPORE_NEIGHBOURHOODS}
                  onSelectNeighbourhood={(id) => setActiveNeighbourhoodId(id)}
                  onSelectProperty={() => setIsPropertiesOpen(true)}
                />

                {/* Granular Detail Tabs & Deep Insights */}
                <NeighbourhoodDetailTabs
                  scoreItem={activeScoreItem}
                  query={query}
                  isSaved={savedIds.includes(activeScoreItem.neighbourhoodId)}
                  isCompared={compareIds.includes(activeScoreItem.neighbourhoodId)}
                  onToggleSave={() => handleToggleSave(activeScoreItem.neighbourhoodId)}
                  onToggleCompare={() => handleToggleCompare(activeScoreItem.neighbourhoodId)}
                  onOpenProperties={() => setIsPropertiesOpen(true)}
                  onOpenExportReport={() => setIsExportReportOpen(true)}
                  onOpenRentVsBuy={() => setIsRentVsBuyOpen(true)}
                />
              </div>
            </div>
          </main>
        </div>
      )}

      {/* Modals & Dialogs */}
      <RentVsBuyModal
        isOpen={isRentVsBuyOpen}
        onClose={() => setIsRentVsBuyOpen(false)}
        neighbourhood={activeScoreItem.neighbourhood}
        initialPrice={activeScoreItem.indicativePrice || activeScoreItem.neighbourhood.medianCondoPrice3BR}
        initialRent={activeScoreItem.neighbourhood.rentalCondo3BRMonthly}
      />
      <SearchFiltersModal
        isOpen={isSearchFilterOpen}
        onClose={() => setIsSearchFilterOpen(false)}
        initialQuery={query}
        onApplyFilters={(newQ) => {
          setQuery(newQ);
          setCurrentView('results');
        }}
      />

      <CompareModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        compareNeighbourhoods={compareNeighbourhoods}
        allScores={scores}
        query={query}
        onRemoveFromCompare={(id) => handleToggleCompare(id)}
      />

      <SavedModal
        isOpen={isSavedOpen}
        onClose={() => setIsSavedOpen(false)}
        savedNeighbourhoods={savedNeighbourhoods}
        allScores={scores}
        onSelectNeighbourhood={(id) => setActiveNeighbourhoodId(id)}
        onRemoveFromSaved={(id) => handleToggleSave(id)}
        onAddToCompare={(id) => handleToggleCompare(id)}
      />

      <PropertiesModal
        isOpen={isPropertiesOpen}
        onClose={() => setIsPropertiesOpen(false)}
        neighbourhood={activeScoreItem.neighbourhood}
      />

      <ExportReportModal
        isOpen={isExportReportOpen}
        onClose={() => setIsExportReportOpen(false)}
        scoreItem={activeScoreItem}
        query={query}
      />

      <InfoModals
        type={infoModalType}
        onClose={() => setInfoModalType(null)}
      />
    </div>
  );
}
