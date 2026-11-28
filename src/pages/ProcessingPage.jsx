import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { sessionApi } from '../api/sessionApi';
import { 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  ArrowRight, 
  RefreshCw, 
  RotateCcw,
  Layers,
  BrainCircuit,
  FileCheck2,
  ListOrdered
} from 'lucide-react';
import { notifications } from '../utils/notifications';
import { getUserFriendlyMessage } from '../utils/userMessages';

const STAGES = [
  { key: 'INITIALIZING', label: 'Initializing Session', icon: Layers, pct: 10 },
  { key: 'PARSING_RESUME', label: 'Parsing Resume & Competencies', icon: FileCheck2, pct: 25 },
  { key: 'MAPPING_ROLE_REQUIREMENTS', label: 'Mapping Target Role & Stack', icon: BrainCircuit, pct: 50 },
  { key: 'GENERATING_QUESTIONS', label: 'Creating Interview Questions', icon: Sparkles, pct: 75 },
  { key: 'FINALIZING_PREPARATION', label: 'Structuring Explanations & Scenarios', icon: ListOrdered, pct: 90 },
  { key: 'COMPLETED', label: 'Preparation Ready', icon: CheckCircle2, pct: 100 },
];

export const ProcessingPage = () => {
  const { id: sessionId } = useParams();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [status, setStatus] = useState('PENDING'); // PENDING | PROCESSING | COMPLETED | FAILED
  const [currentStage, setCurrentStage] = useState('INITIALIZING');
  const [percentage, setPercentage] = useState(10);
  const [statusMessage, setStatusMessage] = useState('Starting your preparation session...');
  const [errorMessage, setErrorMessage] = useState('');
  const [tipsIndex, setTipsIndex] = useState(0);

  const completionHandledRef = useRef(false);

  const interviewTips = [
    "Structure your answers using the STAR method: Situation, Task, Action, and Result.",
    "When asked a technical design question, always clarify scale and constraints before proposing architecture.",
    "Speak your thought process out loud—interviewers care as much about your problem solving as the final answer.",
    "Relate answers back to actual projects on your resume whenever possible for higher credibility.",
    "Don't hesitate to take a 5-second pause to organize your thoughts before answering tough behavioral questions."
  ];

  // Rotate tips periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setTipsIndex((prev) => (prev + 1) % interviewTips.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  // Fetch session details on mount (recovers session on page refresh)
  const fetchSessionState = async () => {
    try {
      const res = await sessionApi.getSession(sessionId);
      const data = res.data;
      setSession(data);
      setStatus(data.status);
      if (data.progressStage) setCurrentStage(data.progressStage);
      if (data.progressPercentage) setPercentage(data.progressPercentage);

      if (data.status === 'COMPLETED') {
        navigate(`/results/${sessionId}`, { replace: true });
        return true;
      }

      if (data.status === 'FAILED') {
        setErrorMessage(
          getUserFriendlyMessage(
            { response: { status: 500, data: { message: data.errorMessage } } },
            'We could not finish generating your interview guide.'
          )
        );
        return true;
      }

      return false;
    } catch (err) {
      console.error('Failed to recover session state:', err);
      setStatusMessage(
        getUserFriendlyMessage(err, 'We could not reconnect to your preparation session. Trying again...')
      );
      return false;
    }
  };

  useEffect(() => {
    let isActive = true;
    let pollTimer = null;
    let pollInFlight = false;

    const stopPolling = () => {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    };

    const handleCompletion = () => {
      if (completionHandledRef.current) return;
      completionHandledRef.current = true;
      stopPolling();
      notifications.success('Your interview guide is ready.', {
        id: `session-ready-${sessionId}`,
      });
      navigate(`/results/${sessionId}`, { replace: true });
    };

    // 1. Recover state immediately from backend (survives browser refresh)
    fetchSessionState().then((finished) => {
      if (!isActive || finished) return;

      // 2. Fallback polling every 3 seconds to guarantee progress tracking
      pollTimer = setInterval(async () => {
        if (!isActive || pollInFlight || completionHandledRef.current) return;
        pollInFlight = true;

        try {
          const res = await sessionApi.getSessionProgress(sessionId);
          const p = res.data;
          setStatus(p.status);
          if (p.stage) setCurrentStage(p.stage);
          if (p.percentage) setPercentage(p.percentage);
          if (p.message) setStatusMessage(p.message);

          if (p.status === 'COMPLETED') {
            handleCompletion();
          } else if (p.status === 'FAILED') {
            stopPolling();
            setErrorMessage(
              getUserFriendlyMessage(
                { response: { status: 500, data: { message: p.message } } },
                'We could not finish generating your interview guide.'
              )
            );
          }
        } catch (e) {
          console.warn('Polling error:', e);
          setStatusMessage('Connection interrupted. We are trying to reconnect...');
        } finally {
          pollInFlight = false;
        }
      }, 3000);
    });

    return () => {
      isActive = false;
      stopPolling();
    };
  }, [sessionId, navigate]);

  const getCurrentStageIndex = () => {
    const idx = STAGES.findIndex((s) => s.key === currentStage);
    return idx >= 0 ? idx : 0;
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute w-[600px] h-[600px] bg-primary-900/10 blur-[150px] rounded-full pointer-events-none top-1/4 -left-20"></div>
      <div className="absolute w-[600px] h-[600px] bg-accent-900/10 blur-[150px] rounded-full pointer-events-none bottom-1/4 -right-20"></div>

      <div className="w-full max-w-2xl relative z-10 space-y-8">
        {/* Main Processing Card */}
        <div className="glass-card p-8 sm:p-10 shadow-2xl relative overflow-hidden border-primary-500/20">
          {status === 'FAILED' ? (
            <div className="text-center py-6 space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-red-950/80 border border-red-500/40 text-red-400 flex items-center justify-center mx-auto shadow-lg shadow-red-950/50">
                <AlertCircle className="w-8 h-8" />
              </div>

              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Generation Failed</h2>
                <p className="text-sm text-gray-400 max-w-md mx-auto">
                  {errorMessage || "We encountered an issue communicating with the AI model."}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-gray-900 border border-gray-800 text-xs text-emerald-400 max-w-md mx-auto">
                <CheckCircle2 className="w-4 h-4 inline-block mr-1 -mt-0.5" />
                <strong>Your daily quota was protected</strong> and was not deducted for this failed attempt.
              </div>

              <div className="flex justify-center gap-3 pt-4">
                <Link to="/generate" className="btn-primary text-xs py-2.5 px-5 flex items-center gap-1.5">
                  <RotateCcw className="w-4 h-4" /> Try Again
                </Link>
                <Link to="/dashboard" className="btn-secondary text-xs py-2.5 px-5">
                  Return to Dashboard
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Header */}
              <div className="text-center space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-950/80 border border-primary-500/30 text-primary-300 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                  <span>Interview preparation in progress</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                  Synthesizing Interview Strategy
                </h1>
                <p className="text-sm text-gray-400">
                  Target: <span className="text-primary-300 font-semibold">{session?.jobRole || 'Configured Role'}</span>
                </p>
              </div>

              {/* Progress Bar & Percentage */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-400 font-medium">{statusMessage}</span>
                  <span className="text-primary-400 font-bold font-mono text-sm">{percentage}%</span>
                </div>

                <div className="w-full bg-gray-900 rounded-full h-3 p-0.5 border border-gray-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary-500 via-primary-400 to-accent-500 transition-all duration-700 ease-out shadow-lg shadow-primary-500/50"
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              </div>

              {/* Real-time Stages Timeline */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  Progress Pipeline
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {STAGES.slice(1, 5).map((stage, idx) => {
                    const StageIcon = stage.icon;
                    const stageIdx = STAGES.findIndex((s) => s.key === stage.key);
                    const currentIdx = getCurrentStageIndex();
                    const isDone = currentIdx > stageIdx;
                    const isCurrent = currentIdx === stageIdx;

                    return (
                      <div
                        key={stage.key}
                        className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${
                          isDone
                            ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300'
                            : isCurrent
                            ? 'bg-primary-950/50 border-primary-500/60 text-white shadow-md shadow-primary-950'
                            : 'bg-gray-900/30 border-gray-800/80 text-gray-600'
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            isDone
                              ? 'bg-emerald-900 text-emerald-300'
                              : isCurrent
                              ? 'bg-primary-600 text-white animate-pulse'
                              : 'bg-gray-800 text-gray-600'
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <StageIcon className="w-4 h-4" />
                          )}
                        </div>

                        <span className="text-xs font-medium truncate">{stage.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Informational Interview Tip Box */}
              <div className="p-4 rounded-xl bg-gray-900/80 border border-gray-800/80 space-y-1">
                <div className="text-[11px] font-bold text-accent-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3" /> Interview Preparation Tip
                </div>
                <p className="text-xs text-gray-300 italic leading-relaxed">
                  "{interviewTips[tipsIndex]}"
                </p>
              </div>

              {/* Refresh-safe badge */}
              <div className="text-center text-[11px] text-gray-600 flex items-center justify-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>You can safely refresh this page. Your session is persisted in the database.</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
