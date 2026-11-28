import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { extractTextFromFile } from '../utils/pdfParser';
import { sessionApi } from '../api/sessionApi';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  X, 
  Edit3, 
  Plus, 
  Sliders, 
  HelpCircle 
} from 'lucide-react';
import { notifications } from '../utils/notifications';
import { getUserFriendlyMessage } from '../utils/userMessages';

export const GeneratePage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Resume State
  const [file, setFile] = useState(null);
  const [extracting, setExtracting] = useState(false);
  const [resumeText, setResumeText] = useState('');
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'text'

  // Job Preferences State
  const [jobRole, setJobRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('MID');
  const [technologies, setTechnologies] = useState(['React', 'TypeScript', 'Node.js']);
  const [newTech, setNewTech] = useState('');
  const [questionCount, setQuestionCount] = useState(10);
  const [questionTypes, setQuestionTypes] = useState(['technical', 'behavioral', 'situational']);

  // Submission State
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleFileUpload = async (uploadedFile) => {
    if (!uploadedFile) return;
    setFile(uploadedFile);
    setExtracting(true);
    setError('');

    try {
      const text = await extractTextFromFile(uploadedFile);
      setResumeText(text);
      notifications.success(`Resume imported. ${text.split(' ').length} words are ready to review.`);
    } catch (err) {
      console.error('File parsing error:', err);
      setError(err.message || 'Failed to extract text from file.');
    } finally {
      setExtracting(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const addTechnology = () => {
    if (newTech.trim() && !technologies.includes(newTech.trim())) {
      setTechnologies([...technologies, newTech.trim()]);
      setNewTech('');
    }
  };

  const removeTechnology = (tech) => {
    setTechnologies(technologies.filter((t) => t !== tech));
  };

  const toggleQuestionType = (type) => {
    if (questionTypes.includes(type)) {
      if (questionTypes.length > 1) {
        setQuestionTypes(questionTypes.filter((t) => t !== type));
      } else {
        notifications.error('Choose at least one question category.');
      }
    } else {
      setQuestionTypes([...questionTypes, type]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!resumeText.trim()) {
      setError('Please upload a resume or paste your resume content.');
      return;
    }

    if (!jobRole.trim()) {
      setError('Please specify your target job role.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        jobRole: jobRole.trim(),
        experienceLevel,
        technologies,
        questionCount,
        questionTypes,
        resumeText: resumeText.trim(),
      };

      const response = await sessionApi.generateInterview(payload);
      const session = response.data;

      notifications.success('Your interview preparation has started.');
      navigate(`/processing/${session.id}`);
    } catch (err) {
      console.error('Failed to generate interview:', err);
      const msg = getUserFriendlyMessage(
        err,
        'We could not start your interview preparation. Please review your details and try again.'
      );
      setError(msg);
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
            Configure Your <span className="gradient-text">Mock Interview</span>
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Add your resume and choose a target role to create a focused interview study guide.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-red-950/60 border border-red-500/30 flex items-center gap-3 text-red-300 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* STEP 1: RESUME EXTRACTION & PREVIEW */}
          <div className="glass-card p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-gray-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-primary-600/30 text-primary-400 flex items-center justify-center font-bold text-xs">
                  1
                </div>
                <h2 className="text-lg font-bold text-white">Resume Source & Extraction</h2>
              </div>

              {/* Tabs */}
              <div className="flex rounded-lg bg-gray-900 p-1 border border-gray-800 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setActiveTab('upload')}
                  className={`px-3 py-1.5 rounded-md transition-colors ${
                    activeTab === 'upload' ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  File Upload
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('text')}
                  className={`px-3 py-1.5 rounded-md transition-colors ${
                    activeTab === 'text' ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Paste Text
                </button>
              </div>
            </div>

            {activeTab === 'upload' ? (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-700 hover:border-primary-500 rounded-2xl p-8 text-center cursor-pointer transition-all hover:bg-gray-900/40"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => handleFileUpload(e.target.files[0])}
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                />

                <div className="w-14 h-14 rounded-2xl bg-gray-900 border border-gray-800 flex items-center justify-center text-primary-400 mx-auto mb-4">
                  {extracting ? (
                    <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <UploadCloud className="w-7 h-7" />
                  )}
                </div>

                <h3 className="text-sm font-semibold text-white mb-1">
                  {extracting ? 'Extracting text locally in browser...' : 'Click or drag & drop your resume'}
                </h3>
                <p className="text-xs text-gray-500">
                  Supports PDF and DOCX files. Processed entirely client-side.
                </p>

                {file && (
                  <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Loaded: {file.name}</span>
                  </div>
                )}
              </div>
            ) : null}

            {/* Resume Text Editor / Preview */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-gray-300 flex items-center gap-1.5">
                  <Edit3 className="w-3.5 h-3.5 text-primary-400" />
                  Extracted Resume Content (Editable)
                </label>
                {resumeText && (
                  <span className="text-[11px] text-gray-500">
                    {resumeText.split(/\s+/).filter(Boolean).length} words
                  </span>
                )}
              </div>
              <textarea
                rows={7}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Upload a file or paste your complete resume text here (experience, skills, projects, achievements)..."
                className="input-field font-mono text-xs leading-relaxed resize-y"
              />
            </div>
          </div>

          {/* STEP 2: JOB TARGETS & PREFERENCES */}
          <div className="glass-card p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-2.5 border-b border-gray-800 pb-4">
              <div className="w-7 h-7 rounded-lg bg-accent-600/30 text-accent-400 flex items-center justify-center font-bold text-xs">
                2
              </div>
              <h2 className="text-lg font-bold text-white">Target Role & Preferences</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Job Role */}
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">
                  Target Job Title / Role *
                </label>
                <input
                  type="text"
                  required
                  value={jobRole}
                  onChange={(e) => setJobRole(e.target.value)}
                  placeholder="e.g. Senior Full Stack Engineer"
                  className="input-field"
                />
              </div>

              {/* Experience Level */}
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">
                  Seniority Level
                </label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="input-field bg-gray-900"
                >
                  <option value="FRESHER">Fresher / Graduate (0 years)</option>
                  <option value="JUNIOR">Junior (1 - 2 years)</option>
                  <option value="MID">Mid-Level (3 - 5 years)</option>
                  <option value="SENIOR">Senior (5 - 8 years)</option>
                  <option value="LEAD">Lead / Principal (8+ years)</option>
                </select>
              </div>
            </div>

            {/* Technologies */}
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">
                Target Technologies & Stack
              </label>
              <div className="flex flex-wrap gap-2 mb-3">
                {technologies.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium bg-gray-800 border border-gray-700 text-gray-200"
                  >
                    {tech}
                    <button
                      type="button"
                      onClick={() => removeTechnology(tech)}
                      className="text-gray-400 hover:text-red-400"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTech}
                  onChange={(e) => setNewTech(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTechnology();
                    }
                  }}
                  placeholder="Add skill (e.g. Docker, PostgreSQL, AWS)..."
                  className="input-field"
                />
                <button
                  type="button"
                  onClick={addTechnology}
                  className="px-4 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-white font-medium text-xs flex items-center gap-1 border border-gray-700 transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
            </div>

            {/* Question Count Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-gray-300">
                  Number of Questions to Generate: <strong className="text-primary-400">{questionCount}</strong>
                </label>
                <span className="text-xs text-gray-500">Range: 5 to 20</span>
              </div>
              <input
                type="range"
                min="5"
                max="20"
                step="1"
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full accent-primary-500 cursor-pointer"
              />
            </div>

            {/* Question Types */}
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-2">
                Question Categories
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'technical', label: 'Technical Depth', desc: 'Architecture, coding & design' },
                  { id: 'behavioral', label: 'Behavioral & STAR', desc: 'Leadership, teamwork & culture' },
                  { id: 'situational', label: 'Situational & Scenarios', desc: 'Problem-solving under stress' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleQuestionType(item.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      questionTypes.includes(item.id)
                        ? 'bg-primary-950/40 border-primary-500/50 text-white'
                        : 'bg-gray-900/30 border-gray-800 text-gray-400 hover:border-gray-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold">{item.label}</span>
                      {questionTypes.includes(item.id) && (
                        <CheckCircle2 className="w-4 h-4 text-primary-400" />
                      )}
                    </div>
                    <div className="text-[11px] text-gray-500">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Launch Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full btn-primary py-4 text-base font-bold flex items-center justify-center gap-2 shadow-xl shadow-primary-600/30"
          >
            {submitting ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Initializing Session...</span>
              </div>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Launch AI Interview Preparation</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
