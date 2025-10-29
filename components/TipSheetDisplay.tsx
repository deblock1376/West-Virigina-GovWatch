import React, { useState } from 'react';
import { TipSheet, Meeting } from '../services/geminiService';

interface TipSheetDisplayProps {
  municipality: string | null;
  tipSheet: TipSheet | null;
  isLoading: boolean;
  error: string | null;
}

const StatusBadge: React.FC<{ status: Meeting['status'] }> = ({ status }) => {
  const baseClasses = "text-xs font-semibold mr-2 px-2.5 py-0.5 rounded-full";
  const statusStyles = {
    'Upcoming': "bg-blue-900 text-blue-300",
    'Happened': "bg-green-900 text-green-300",
    'Cancelled': "bg-red-900 text-red-300",
    'Unknown': "bg-slate-700 text-slate-300",
  };
  return <span className={`${baseClasses} ${statusStyles[status]}`}>{status}</span>;
};

const MeetingCard: React.FC<{ meeting: Meeting }> = ({ meeting }) => (
  <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 mb-4 transition-shadow hover:shadow-lg hover:border-slate-600">
    <div className="flex justify-between items-start mb-2">
      <h3 className="text-lg font-bold text-slate-200">{meeting.title}</h3>
      <div className="flex-shrink-0 ml-2">
        <StatusBadge status={meeting.status} />
      </div>
    </div>
    <p className="text-sm text-slate-400 font-mono mb-4">{meeting.date}</p>
    
    <div className="space-y-3 text-sm">
      <div>
        <h4 className="font-semibold text-slate-300">Agenda Summary</h4>
        <p className="text-slate-400 whitespace-pre-wrap">{meeting.agenda_summary}</p>
      </div>
      <div>
        <h4 className="font-semibold text-slate-300">Key Decisions / Outcomes</h4>
        <p className="text-slate-400 whitespace-pre-wrap">{meeting.key_decisions}</p>
      </div>
      {meeting.source_url && (
         <div>
            <a 
              href={meeting.source_url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-cyan-400 hover:text-cyan-300 hover:underline inline-flex items-center"
            >
              Meeting Source
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
         </div>
      )}
    </div>
  </div>
);

const allStatuses: Meeting['status'][] = ['Upcoming', 'Happened', 'Cancelled', 'Unknown'];

const TipSheetDisplay: React.FC<TipSheetDisplayProps> = ({
  municipality,
  tipSheet,
  isLoading,
  error,
}) => {
  const [selectedStatuses, setSelectedStatuses] = useState<Meeting['status'][]>(allStatuses);

  const handleStatusToggle = (statusToToggle: Meeting['status']) => {
    setSelectedStatuses(prevSelected => {
      if (prevSelected.includes(statusToToggle)) {
        return prevSelected.filter(status => status !== statusToToggle);
      } else {
        return [...prevSelected, statusToToggle];
      }
    });
  };

  const filteredMeetings = tipSheet?.meetings.filter(meeting =>
    selectedStatuses.includes(meeting.status)
  ) ?? [];

  const renderContent = () => {
    if (isLoading) {
      return (
        <div>
          <div className="flex justify-center items-center text-slate-400 mb-6 text-center">
            <svg className="animate-spin h-5 w-5 mr-3 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Analyzing sources and preparing your report... this may take a moment.</span>
          </div>
          <div className="space-y-4">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="animate-pulse bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                <div className="h-4 bg-slate-700 rounded w-3/4 mb-3"></div>
                <div className="h-3 bg-slate-700 rounded w-1/4 mb-4"></div>
                <div className="h-3 bg-slate-700 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-slate-700 rounded w-full"></div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-red-400 bg-red-900/50 border border-red-700 p-4 rounded-md">
          <h3 className="font-bold">An Error Occurred</h3>
          <p>{error}</p>
        </div>
      );
    }

    if (tipSheet) {
      return (
        <>
          {tipSheet.meetings && tipSheet.meetings.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-2 border-b border-slate-700 pb-4">
              <span className="text-sm font-medium text-slate-400 mr-2">Filter by Status:</span>
              {allStatuses.map(status => {
                const isSelected = selectedStatuses.includes(status);
                return (
                  <button
                    key={status}
                    onClick={() => handleStatusToggle(status)}
                    className={`px-3 py-1 text-xs font-semibold rounded-full transition-all duration-200 ${
                      isSelected
                        ? 'bg-cyan-500 text-white shadow-md'
                        : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          )}

          {filteredMeetings.length > 0 ? (
            <div>
              {filteredMeetings.map((meeting) => (
                <MeetingCard key={`${meeting.date}-${meeting.title}`} meeting={meeting} />
              ))}
            </div>
          ) : tipSheet.meetings && tipSheet.meetings.length > 0 ? (
            <p className="text-slate-400 text-center py-8">No meetings match the selected filters.</p>
          ) : (
            <p className="text-slate-400 text-center py-8">No specific meeting information could be found for this municipality. Try a broader search.</p>
          )}

          {tipSheet.sources && tipSheet.sources.length > 0 && (
            <div className="mt-6 pt-4 border-t border-slate-700">
              <h3 className="text-lg font-semibold text-slate-300 mb-3">General Sources</h3>
              <ul className="list-disc list-inside space-y-2 text-sm">
                {tipSheet.sources.map((source) => (
                  <li key={source.uri} className="truncate">
                    <a
                      href={source.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-400 hover:text-cyan-300 hover:underline transition"
                      title={source.title}
                    >
                      {source.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      );
    }

    return (
      <div className="text-center text-slate-500 py-10">
        <p>Select a municipality and click "Generate Tip Sheet" to see AI-powered reporting leads.</p>
      </div>
    );
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4 border-b-2 border-slate-700 pb-2 text-slate-300">
        {isLoading ? `Scraping info for ${municipality}...` : `GovWatch Report: ${municipality || 'N/A'}`}
      </h2>
      <div className="bg-slate-900/70 p-6 rounded-lg min-h-[200px]">
        {renderContent()}
      </div>
    </div>
  );
};

export default TipSheetDisplay;