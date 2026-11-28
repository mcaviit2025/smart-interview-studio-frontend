import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { sessionApi } from '../api/sessionApi';
import { 
  Bookmark, 
  BookmarkCheck, 
  Download, 
  Search, 
  Filter, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  FileText,
  Loader2,
  Share2
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { notifications } from '../utils/notifications';
import { getUserFriendlyMessage } from '../utils/userMessages';

export const ResultsPage = () => {
  const { id: sessionId } = useParams();

  const [session, setSession] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [bookmarkedIndices, setBookmarkedIndices] = useState(new Set());
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedDifficulty, setSelectedDifficulty] = useState('ALL');
  const [showOnlyBookmarked, setShowOnlyBookmarked] = useState(false);

  // Expanded question card states
  const [expandedIndices, setExpandedIndices] = useState(new Set([0])); // First question expanded by default

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      try {
        const [sessionRes, bookmarksRes] = await Promise.all([
          sessionApi.getSession(sessionId),
          sessionApi.getBookmarks(sessionId),
        ]);

        const sessionData = sessionRes.data;
        setSession(sessionData);

        if (sessionData.questionsResult) {
          try {
            let parsed = sessionData.questionsResult;
            if (typeof parsed === 'string') {
              // Strip code fences if present
              let cleaned = parsed.trim();
              if (cleaned.startsWith('```')) {
                cleaned = cleaned.split('\n').slice(1).join('\n');
                cleaned = cleaned.replace(/```$/, '');
              }
              const parsedObj = JSON.parse(cleaned);
              // Handle if it's { questions: [...] } or direct array [...]
              const questionList = Array.isArray(parsedObj) ? parsedObj : parsedObj.questions || [];
              setQuestions(questionList);
            } else if (Array.isArray(parsed)) {
              setQuestions(parsed);
            } else if (parsed.questions) {
              setQuestions(parsed.questions);
            }
          } catch (e) {
            console.error('Failed to parse questions result JSON:', e);
            notifications.error('We received an unexpected question format. Please refresh or contact support if this continues.');
          }
        }

        if (bookmarksRes.data) {
          setBookmarkedIndices(new Set(bookmarksRes.data));
        }
      } catch (err) {
        console.error('Failed to load session:', err);
        notifications.error(getUserFriendlyMessage(err, 'We could not load this interview guide. Please try again.'));
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [sessionId]);

  const toggleExpand = (idx) => {
    const next = new Set(expandedIndices);
    if (next.has(idx)) {
      next.delete(idx);
    } else {
      next.add(idx);
    }
    setExpandedIndices(next);
  };

  const expandAll = () => {
    setExpandedIndices(new Set(questions.map((_, i) => i)));
  };

  const collapseAll = () => {
    setExpandedIndices(new Set());
  };

  const toggleBookmark = async (idx) => {
    try {
      const res = await sessionApi.toggleBookmark(sessionId, idx);
      const isBookmarked = res.data.bookmarked;

      const next = new Set(bookmarkedIndices);
      if (isBookmarked) {
        next.add(idx);
        notifications.success('Question bookmarked.');
      } else {
        next.delete(idx);
        notifications.success('Bookmark removed.');
      }
      setBookmarkedIndices(next);
    } catch (err) {
      console.error('Bookmark toggle error:', err);
      notifications.error(getUserFriendlyMessage(err, 'We could not update that bookmark. Please try again.'));
    }
  };

  // Download PDF Study Guide
  const handleDownloadPdf = () => {
    try {
      const doc = new jsPDF();

      // Title & Header
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, 210, 35, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text('PrepGenius AI — Interview Study Guide', 14, 18);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text(
        `Role: ${session?.jobRole || 'Target Role'} | Seniority: ${session?.experienceLevel || 'N/A'} | Generated: ${new Date().toLocaleDateString()}`,
        14,
        28
      );

      let currentY = 45;

      questions.forEach((q, index) => {
        // Check page break
        if (currentY > 250) {
          doc.addPage();
          currentY = 20;
        }

        // Question header
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(30, 41, 59); // slate-800
        const qTitle = `${index + 1}. [${(q.type || 'TECHNICAL').toUpperCase()} - ${(q.difficulty || 'MEDIUM').toUpperCase()}] ${q.question}`;
        const splitQ = doc.splitTextToSize(qTitle, 180);
        doc.text(splitQ, 14, currentY);
        currentY += splitQ.length * 6 + 4;

        // Answer
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(51, 65, 85); // slate-700
        const answerText = `Ideal Response: ${q.answer}`;
        const splitAnswer = doc.splitTextToSize(answerText, 180);
        doc.text(splitAnswer, 14, currentY);
        currentY += splitAnswer.length * 5 + 4;

        // Explanation
        if (q.explanation) {
          doc.setFontSize(9);
          doc.setTextColor(100, 116, 139); // slate-500
          const expText = `Why this is asked: ${q.explanation}`;
          const splitExp = doc.splitTextToSize(expText, 180);
          doc.text(splitExp, 14, currentY);
          currentY += splitExp.length * 4.5 + 4;
        }

        // Follow-ups
        if (q.follow_up_questions && q.follow_up_questions.length > 0) {
          doc.setFontSize(9);
          doc.setTextColor(71, 85, 105);
          doc.text('Potential Follow-ups:', 14, currentY);
          currentY += 4.5;
          q.follow_up_questions.forEach((f) => {
            const fText = ` • ${f}`;
            const splitF = doc.splitTextToSize(fText, 175);
            doc.text(splitF, 18, currentY);
            currentY += splitF.length * 4.5;
          });
          currentY += 4;
        }

        // Separator line
        doc.setDrawColor(226, 232, 240);
        doc.line(14, currentY, 196, currentY);
        currentY += 8;
      });

      doc.save(`PrepGenius_${session?.jobRole?.replace(/\s+/g, '_') || 'Interview'}_Guide.pdf`);
      notifications.success('Your interview guide has been downloaded.');
    } catch (e) {
      console.error('PDF export error:', e);
      notifications.error('We could not create the PDF. Please try again.');
    }
  };

  // Filter questions
  const filteredQuestions = questions.filter((q, idx) => {
    if (showOnlyBookmarked && !bookmarkedIndices.has(idx)) {
      return false;
    }

    if (selectedType !== 'ALL' && q.type?.toLowerCase() !== selectedType.toLowerCase()) {
      return false;
    }

    if (selectedDifficulty !== 'ALL' && q.difficulty?.toLowerCase() !== selectedDifficulty.toLowerCase()) {
      return false;
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      const matchQ = q.question?.toLowerCase().includes(term);
      const matchA = q.answer?.toLowerCase().includes(term);
      const matchE = q.explanation?.toLowerCase().includes(term);
      if (!matchQ && !matchA && !matchE) return false;
    }

    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary-500 animate-spin mb-4" />
        <p className="text-gray-400 text-sm">Loading tailored interview questions...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Back and Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-900 pb-6">
          <div className="space-y-1">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span className="gradient-text">{session?.jobRole}</span> Interview Kit
            </h1>
            <p className="text-xs text-gray-400">
              {session?.experienceLevel} Level • {questions.length} Personalized AI Questions • Generated {new Date(session?.createdAt).toLocaleDateString()}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleDownloadPdf}
              className="btn-primary text-xs py-2.5 px-4 flex items-center gap-2 shadow-lg shadow-primary-600/30"
            >
              <Download className="w-4 h-4" />
              <span>Export PDF Guide</span>
            </button>
          </div>
        </div>

        {/* Filter and Search Controls */}
        <div className="glass-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search input */}
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search question topics, keywords, answers..."
                className="input-field pl-9 text-xs"
              />
            </div>

            {/* Type Filter */}
            <div className="flex items-center gap-2">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="input-field bg-gray-900 text-xs py-2.5"
              >
                <option value="ALL">All Categories</option>
                <option value="technical">Technical</option>
                <option value="behavioral">Behavioral</option>
                <option value="situational">Situational</option>
              </select>

              {/* Difficulty Filter */}
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="input-field bg-gray-900 text-xs py-2.5"
              >
                <option value="ALL">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-800 text-xs">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer select-none text-gray-300">
                <input
                  type="checkbox"
                  checked={showOnlyBookmarked}
                  onChange={(e) => setShowOnlyBookmarked(e.target.checked)}
                  className="rounded border-gray-700 bg-gray-900 text-primary-500 focus:ring-0"
                />
                <span>Show Bookmarked Only ({bookmarkedIndices.size})</span>
              </label>

              <span className="text-gray-600">|</span>
              <span className="text-gray-400">
                Showing {filteredQuestions.length} of {questions.length} questions
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={expandAll}
                className="px-2.5 py-1 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors"
              >
                Expand All
              </button>
              <button
                onClick={collapseAll}
                className="px-2.5 py-1 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors"
              >
                Collapse All
              </button>
            </div>
          </div>
        </div>

        {/* Questions List */}
        <div className="space-y-4">
          {filteredQuestions.length === 0 ? (
            <div className="glass-card py-12 text-center">
              <HelpCircle className="w-10 h-10 text-gray-600 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-gray-300">No matching questions found</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1">
                Try loosening your search terms or clearing your category/bookmark filters.
              </p>
            </div>
          ) : (
            filteredQuestions.map((q, filteredIdx) => {
              // Find the original index of this question in the full array
              const originalIdx = questions.indexOf(q);
              const isExpanded = expandedIndices.has(originalIdx);
              const isBookmarked = bookmarkedIndices.has(originalIdx);

              const badgeColor =
                q.difficulty?.toLowerCase() === 'hard'
                  ? 'bg-red-950/80 text-red-400 border-red-500/30'
                  : q.difficulty?.toLowerCase() === 'easy'
                  ? 'bg-emerald-950/80 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-950/80 text-amber-400 border-amber-500/30';

              return (
                <div
                  key={originalIdx}
                  className="glass-card rounded-2xl border border-gray-800/80 hover:border-gray-700 transition-all overflow-hidden"
                >
                  {/* Question Header Card */}
                  <div className="p-5 flex items-start justify-between gap-4">
                    <div
                      onClick={() => toggleExpand(originalIdx)}
                      className="flex-1 flex items-start gap-3 cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-xl bg-gray-900 border border-gray-800 flex items-center justify-center font-bold text-xs text-primary-400 flex-shrink-0 mt-0.5">
                        {originalIdx + 1}
                      </div>

                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase border ${badgeColor}`}>
                            {q.difficulty || 'Medium'}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase bg-gray-800 text-gray-300 border border-gray-700">
                            {q.type || 'Technical'}
                          </span>
                        </div>

                        <h3 className="text-sm sm:text-base font-semibold text-white leading-snug">
                          {q.question}
                        </h3>
                      </div>
                    </div>

                    {/* Bookmark and Expand Buttons */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => toggleBookmark(originalIdx)}
                        className={`p-2 rounded-xl transition-all ${
                          isBookmarked
                            ? 'bg-primary-950 text-primary-400 border border-primary-500/40'
                            : 'text-gray-500 hover:text-gray-300 hover:bg-gray-900'
                        }`}
                        title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Question'}
                      >
                        {isBookmarked ? (
                          <BookmarkCheck className="w-4 h-4 fill-primary-400" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        onClick={() => toggleExpand(originalIdx)}
                        className="p-2 text-gray-500 hover:text-white hover:bg-gray-900 rounded-xl transition-colors"
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Content: Answer, Explanation, Follow-ups */}
                  {isExpanded && (
                    <div className="px-5 pb-6 pt-2 border-t border-gray-800/60 space-y-4 bg-black/20">
                      {/* Ideal Model Answer */}
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Candidate Model Answer</span>
                        </div>
                        <div className="p-4 rounded-xl bg-gray-900/90 border border-gray-800 text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-line">
                          {q.answer}
                        </div>
                      </div>

                      {/* Explanation: Why this is asked */}
                      {q.explanation && (
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-primary-400 uppercase tracking-wider">
                            <Lightbulb className="w-3.5 h-3.5" />
                            <span>Interviewer Rationale & Insight</span>
                          </div>
                          <p className="text-xs text-gray-400 leading-relaxed italic bg-gray-900/40 p-3 rounded-xl border border-gray-800/40">
                            {q.explanation}
                          </p>
                        </div>
                      )}

                      {/* Follow-up Questions */}
                      {q.follow_up_questions && q.follow_up_questions.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-xs font-bold text-accent-400 uppercase tracking-wider">
                            Probable Follow-Up Questions
                          </div>
                          <div className="space-y-1.5">
                            {q.follow_up_questions.map((fu, fIdx) => (
                              <div
                                key={fIdx}
                                className="text-xs text-gray-300 flex items-start gap-2 bg-gray-900/30 p-2.5 rounded-lg border border-gray-800/40"
                              >
                                <span className="text-accent-400 font-bold">•</span>
                                <span>{fu}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
