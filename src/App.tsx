import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, Upload, Briefcase, FileSignature, MessageSquare, CheckCircle2, ChevronRight, Download, Sparkles, AlertCircle, X, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import * as htmlToImage from 'html-to-image';
import { jsPDF } from 'jspdf';

import { Button } from './components/ui/Button';
import { Input } from './components/ui/Input';
import { Textarea } from './components/ui/Textarea';
import { CVPreview } from './components/CVPreview';
import { generateCV, analyzeAndRewriteCV, generateCoverLetter, generateInterviewQuestions } from './lib/gemini';
import { CVData, InterviewQuestion, CVAnalysis } from './types';

type Step = 'welcome' | 'input' | 'processing' | 'result';
type InputType = 'scratch' | 'paste';
type Template = 'minimalist' | 'modern' | 'executive' | 'creative' | 'professional';
type Tab = 'cv' | 'coverLetter' | 'interview' | 'analysis';

export default function App() {
  const [step, setStep] = useState<Step>('welcome');
  const [inputType, setInputType] = useState<InputType>('scratch');
  const [jobDescription, setJobDescription] = useState('');
  const [pastedCV, setPastedCV] = useState('');
  const [formData, setFormData] = useState({
    fullName: '', phone: '', email: '', location: '', jobTitle: '',
    education: '', skills: '', experience: '', projects: '', languages: '', certifications: ''
  });
  
  const [generatedCV, setGeneratedCV] = useState<CVData | null>(null);
  const [generatedCoverLetter, setGeneratedCoverLetter] = useState<string | null>(null);
  const [generatedInterviewQuestions, setGeneratedInterviewQuestions] = useState<InterviewQuestion[] | null>(null);
  const [analysis, setAnalysis] = useState<CVAnalysis | null>(null);
  
  const [selectedTemplate, setSelectedTemplate] = useState<Template>('professional');
  const [activeTab, setActiveTab] = useState<Tab>('cv');
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [isGeneratingExtra, setIsGeneratingExtra] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<{ name: string, data: string, mimeType: string } | null>(null);

  const cvRef = useRef<HTMLDivElement>(null);
  
  const loadingMessages = [
    "Analyzing your professional background...",
    "Optimizing keywords for ATS systems...",
    "Structuring your experience for maximum impact...",
    "Tailoring achievements to your target role...",
    "Polishing the final layout...",
    "Almost there! Just a few more seconds..."
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (step === 'processing') {
      interval = setInterval(() => {
        setLoadingMessageIndex((prev) => (prev + 1) % loadingMessages.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [step]);

  const handleDownloadPDF = async () => {
    if (!cvRef.current) return;
    
    setIsDownloading(true);
    const element = cvRef.current;
    
    try {
      // Ensure fonts are loaded
      await document.fonts.ready;
      
      // Use html-to-image to capture the element
      // It handles modern CSS (like oklch/oklab) much better than html2canvas
      const dataUrl = await htmlToImage.toPng(element, {
        quality: 1,
        pixelRatio: 3, // High resolution for crisp text
        backgroundColor: '#ffffff',
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left',
          margin: '0',
          boxShadow: 'none'
        }
      });
      
      // Create PDF
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      // Calculate image dimensions to fit PDF width
      const imgProps = pdf.getImageProperties(dataUrl);
      const imgWidth = pdfWidth;
      const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      let heightLeft = imgHeight;
      let position = 0;
      
      // First page
      pdf.addImage(dataUrl, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;
      
      // Additional pages
      while (heightLeft > 0) {
        position -= pdfHeight;
        pdf.addPage();
        pdf.addImage(dataUrl, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }
      
      const filename = generatedCV?.personalInfo?.fullName 
        ? `${generatedCV.personalInfo.fullName.replace(/\s+/g, '_')}_CV.pdf` 
        : 'CV.pdf';
        
      pdf.save(filename);
      
    } catch (err) {
      console.error('PDF generation error:', err);
      // Fallback to native print
      window.print();
    } finally {
      setIsDownloading(false);
    }
  };

  const handleStart = (type: InputType) => {
    setInputType(type);
    setStep('input');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = (event.target?.result as string).split(',')[1];
      setUploadedFile({
        name: file.name,
        data: base64,
        mimeType: file.type || 'application/pdf'
      });
      setPastedCV(''); // Clear pasted text if file is uploaded
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    setStep('processing');
    setError(null);
    try {
      let result: any;
      if (inputType === 'scratch') {
        result = await generateCV(formData, jobDescription);
        setGeneratedCV(result);
      } else {
        const input = uploadedFile ? { data: uploadedFile.data, mimeType: uploadedFile.mimeType } : pastedCV;
        result = await analyzeAndRewriteCV(input, jobDescription);
        setGeneratedCV(result.cv);
        setAnalysis(result.analysis);
        setActiveTab('analysis'); // Show analysis first if pasted
      }
      setStep('result');

      // Generate extra content in background
      setIsGeneratingExtra(true);
      try {
        const cvToUse = result.cv || result;
        const [cl, questions] = await Promise.all([
          generateCoverLetter(cvToUse, jobDescription),
          generateInterviewQuestions(cvToUse.personalInfo.jobTitle, jobDescription)
        ]);
        setGeneratedCoverLetter(cl);
        setGeneratedInterviewQuestions(questions);
      } catch (e) {
        console.error("Extra generation failed", e);
      } finally {
        setIsGeneratingExtra(false);
      }
    } catch (err: any) {
      console.error(err);
      if (err?.message?.includes('429') || err?.message?.includes('RESOURCE_EXHAUSTED') || err?.message?.includes('quota')) {
        setError('API Quota Exceeded: Please wait a minute before trying again. If you have a paid Gemini API key, you can add it in the Settings menu to avoid these limits.');
      } else {
        setError('An error occurred while generating your CV. Please try again.');
      }
      setStep('input');
    }
  };

  const handleGenerateExtras = async () => {
    if (!generatedCV) return;
    setIsGeneratingExtra(true);
    try {
      const [cl, iq] = await Promise.all([
        generateCoverLetter(generatedCV, jobDescription),
        generateInterviewQuestions(generatedCV.personalInfo.jobTitle || 'the role', jobDescription)
      ]);
      setGeneratedCoverLetter(cl);
      setGeneratedInterviewQuestions(iq);
    } catch (err: any) {
      console.error(err);
      if (err?.message?.includes('429') || err?.message?.includes('RESOURCE_EXHAUSTED') || err?.message?.includes('quota')) {
        setError('API Quota Exceeded: Please wait a minute before trying again. If you have a paid Gemini API key, you can add it in the Settings menu to avoid these limits.');
      } else {
        setError('An error occurred while generating extras. Please try again.');
      }
    } finally {
      setIsGeneratingExtra(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-fuchsia-100 selection:text-fuchsia-900 relative overflow-hidden">
      {/* Background Blobs */}
      <div className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-purple-200/30 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="fixed bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-[600px] h-[600px] bg-blue-200/20 rounded-full blur-[120px] pointer-events-none z-0"></div>
      
      {/* Header */}
      <header className="bg-white/40 backdrop-blur-md border-b border-slate-200/50 sticky top-0 z-50 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setStep('welcome')}>
            <div className="bg-gradient-to-br from-violet-600 to-indigo-700 text-white p-2 rounded-xl shadow-lg shadow-indigo-200">
              <Briefcase className="w-6 h-6" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-slate-900">CareerAce</span>
          </div>
          {step === 'result' && (
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={() => setStep('input')} className="rounded-xl border-slate-200 hover:bg-slate-50">
                Edit Input
              </Button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <AnimatePresence mode="wait">
          {/* WELCOME STEP */}
          {step === 'welcome' && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-3xl mx-auto text-center mt-12"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 text-fuchsia-700 text-sm font-semibold mb-6 shadow-sm border border-fuchsia-100 backdrop-blur-sm">
                <Sparkles className="w-4 h-4 text-violet-500" />
                <span>AI-Powered Career Assistant</span>
              </div>
              <h1 className="text-6xl font-black tracking-tight text-slate-900 mb-8 leading-[1.1]">
                Land your dream job with a <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-sky-400">perfect CV</span>
              </h1>
              <p className="text-xl text-slate-600 mb-16 max-w-2xl mx-auto leading-relaxed">
                CareerAce analyzes your experience, tailors it to your target role, and generates an ATS-friendly CV, cover letter, and interview prep in seconds.
              </p>

              <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
                <button
                  onClick={() => handleStart('scratch')}
                  className="group relative bg-white p-10 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-violet-100 hover:-translate-y-2 transition-all duration-300 text-left flex flex-col items-start"
                >
                  <div className="bg-violet-50 p-4 rounded-2xl text-violet-600 mb-6 group-hover:scale-110 transition-transform duration-300">
                    <FileText className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">Build from Scratch</h3>
                  <p className="text-slate-500 text-base mb-8 leading-relaxed">Answer a few questions about your experience and let AI write your CV.</p>
                  <div className="mt-auto w-full">
                    <div className="inline-flex items-center justify-center w-full px-6 py-3 bg-violet-600 text-white rounded-xl font-bold text-sm group-hover:bg-violet-700 transition-colors shadow-lg shadow-violet-200">
                      Start building <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => handleStart('paste')}
                  className="group relative bg-white p-10 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-blue-100 hover:-translate-y-2 transition-all duration-300 text-left flex flex-col items-start"
                >
                  <div className="bg-blue-50 p-4 rounded-2xl text-blue-600 mb-6 group-hover:scale-110 transition-transform duration-300">
                    <Upload className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">Improve Existing CV</h3>
                  <p className="text-slate-500 text-base mb-8 leading-relaxed">Paste your current CV. We'll analyze it, fix weaknesses, and reformat it.</p>
                  <div className="mt-auto w-full">
                    <div className="inline-flex items-center justify-center w-full px-6 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm group-hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200">
                      Analyze CV <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </button>
              </div>
            </motion.div>
          )}

          {/* INPUT STEP */}
          {step === 'input' && (
            <motion.div
              key="input"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-3xl mx-auto"
            >
              <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
                <div className="p-10 border-b border-slate-50 bg-slate-50/30">
                  <h2 className="text-3xl font-black text-slate-900">
                    {inputType === 'scratch' ? 'Tell us about yourself' : 'Paste your current CV'}
                  </h2>
                  <p className="text-slate-500 mt-2 text-lg">
                    {inputType === 'scratch' ? 'Fill in the details below to generate your professional CV.' : 'Paste the text of your current CV below for AI analysis and improvement.'}
                  </p>
                </div>

                <div className="p-10 space-y-10">
                  {error && (
                    <div className="bg-red-50 text-red-700 p-6 rounded-2xl flex items-start gap-4 text-sm border border-red-100 shadow-sm">
                      <AlertCircle className="w-6 h-6 shrink-0 text-red-500" />
                      <p className="font-medium">{error}</p>
                    </div>
                  )}

                  {/* Job Description */}
                  <div className="space-y-4">
                    <label className="block text-base font-bold text-slate-900">
                      Target Job Description <span className="text-slate-400 font-normal ml-2">(Highly recommended)</span>
                    </label>
                    <Textarea
                      placeholder="Paste the job description here to tailor your CV..."
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      className="min-h-[150px] rounded-2xl border-slate-200 focus:ring-violet-500 focus:border-violet-500 p-5 text-base"
                    />
                  </div>

                  <div className="h-px bg-slate-100" />

                  {inputType === 'scratch' ? (
                    <div className="space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Full Name</label>
                          <Input value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} placeholder="Jane Doe" className="rounded-xl border-slate-200 h-12 px-4" />
                        </div>
                        <div className="space-y-3">
                          <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Target Job Title</label>
                          <Input value={formData.jobTitle} onChange={e => setFormData({...formData, jobTitle: e.target.value})} placeholder="Software Engineer" className="rounded-xl border-slate-200 h-12 px-4" />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Email</label>
                          <Input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="jane@example.com" className="rounded-xl border-slate-200 h-12 px-4" />
                        </div>
                        <div className="space-y-3">
                          <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Phone</label>
                          <Input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="+1 234 567 890" className="rounded-xl border-slate-200 h-12 px-4" />
                        </div>
                      </div>
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Location (City, Country)</label>
                        <Input value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="New York, USA" className="rounded-xl border-slate-200 h-12 px-4" />
                      </div>
                      
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Work Experience</label>
                        <Textarea value={formData.experience} onChange={e => setFormData({...formData, experience: e.target.value})} placeholder="List your recent roles, companies, dates, and key responsibilities..." className="min-h-[150px] rounded-2xl border-slate-200 p-5" />
                      </div>

                      <div className="space-y-3">
                        <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Education</label>
                        <Textarea value={formData.education} onChange={e => setFormData({...formData, education: e.target.value})} placeholder="Degrees, universities, graduation years..." className="min-h-[100px] rounded-2xl border-slate-200 p-5" />
                      </div>

                      <div className="space-y-3">
                        <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Skills</label>
                        <Input value={formData.skills} onChange={e => setFormData({...formData, skills: e.target.value})} placeholder="React, TypeScript, Project Management (comma separated)" className="rounded-xl border-slate-200 h-12 px-4" />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Languages</label>
                          <Input value={formData.languages} onChange={e => setFormData({...formData, languages: e.target.value})} placeholder="English (Native), Spanish (Fluent)" className="rounded-xl border-slate-200 h-12 px-4" />
                        </div>
                        <div className="space-y-3">
                          <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Certifications (Optional)</label>
                          <Input value={formData.certifications} onChange={e => setFormData({...formData, certifications: e.target.value})} placeholder="AWS Certified Developer, PMP" className="rounded-xl border-slate-200 h-12 px-4" />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Projects (Optional)</label>
                        <Textarea value={formData.projects} onChange={e => setFormData({...formData, projects: e.target.value})} placeholder="Notable projects, links, and descriptions..." className="min-h-[100px] rounded-2xl border-slate-200 p-5" />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-8">
                      <label className="block text-base font-bold text-slate-900">Upload or Paste your CV</label>
                      
                      <div className="flex items-center gap-6">
                        <label className="flex-1 cursor-pointer bg-slate-50 border-2 border-dashed border-slate-200 hover:border-violet-500 hover:bg-violet-50/30 rounded-[2rem] p-10 text-center transition-all group">
                          <div className="bg-white w-16 h-16 rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                            <Upload className="w-8 h-8 text-violet-600" />
                          </div>
                          <span className="text-lg font-bold text-slate-700 block mb-1">Click to upload PDF</span>
                          <span className="text-sm text-slate-400">or drag and drop your file here</span>
                          <input 
                            type="file" 
                            className="hidden" 
                            accept=".pdf" 
                            onChange={handleFileUpload}
                          />
                        </label>
                      </div>
                      
                      {uploadedFile && (
                        <div className="bg-emerald-50 text-emerald-700 p-5 rounded-2xl flex items-center justify-between border border-emerald-100 shadow-sm">
                          <div className="flex items-center gap-3">
                            <div className="bg-white p-2 rounded-lg shadow-sm">
                              <FileText className="w-5 h-5 text-emerald-600" />
                            </div>
                            <span className="font-bold">{uploadedFile.name}</span>
                          </div>
                          <button onClick={() => setUploadedFile(null)} className="text-emerald-500 hover:text-emerald-700 bg-white p-2 rounded-xl shadow-sm transition-colors">
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      )}

                      <div className="relative flex items-center py-4">
                        <div className="flex-grow border-t border-slate-100"></div>
                        <span className="flex-shrink-0 mx-6 text-slate-400 text-sm font-black uppercase tracking-widest">OR</span>
                        <div className="flex-grow border-t border-slate-100"></div>
                      </div>

                      <Textarea
                        placeholder="Paste the full text of your current CV here..."
                        value={pastedCV}
                        onChange={(e) => setPastedCV(e.target.value)}
                        className="min-h-[300px] rounded-[2rem] border-slate-200 p-8 text-base font-mono"
                        disabled={!!uploadedFile}
                      />
                    </div>
                  )}
                </div>
                
                <div className="p-10 border-t border-slate-50 bg-slate-50/30 flex justify-end gap-4">
                  <Button variant="ghost" onClick={() => setStep('welcome')} className="h-14 px-8 rounded-2xl font-bold text-lg text-slate-500 hover:text-slate-900">Cancel</Button>
                  <Button onClick={handleSubmit} disabled={inputType === 'scratch' ? !formData.fullName : (!pastedCV && !uploadedFile)} className="h-14 px-10 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl font-bold text-lg shadow-lg shadow-violet-200 border-0">
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generate Smart CV
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* PROCESSING STEP */}
          {step === 'processing' && (
            <motion.div
              key="processing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-xl mx-auto text-center py-20"
            >
              <div className="relative inline-block mb-10">
                <div className="w-24 h-24 border-4 border-violet-100 border-t-violet-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="w-8 h-8 text-violet-600 animate-pulse" />
                </div>
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={loadingMessageIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.5 }}
                >
                  <h2 className="text-4xl font-black text-slate-900 mb-4">
                    {loadingMessageIndex === 0 ? "Crafting Your Future..." : "Still Working..."}
                  </h2>
                  <p className="text-slate-500 text-lg h-8">
                    {loadingMessages[loadingMessageIndex]}
                  </p>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}

          {/* RESULT STEP */}
          {step === 'result' && generatedCV && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid lg:grid-cols-[300px_1fr] gap-10 result-grid"
            >
              {/* Sidebar Controls */}
              <div className="space-y-8 no-print">
                <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 p-5 flex flex-col gap-3">
                  {analysis && (
                    <button
                      onClick={() => setActiveTab('analysis')}
                      className={`flex items-center gap-4 px-6 py-5 rounded-2xl text-base font-bold transition-all ${activeTab === 'analysis' ? 'bg-violet-600 text-white shadow-xl shadow-violet-200 scale-[1.02]' : 'text-slate-600 hover:bg-slate-50 hover:text-violet-600'}`}
                    >
                      <CheckCircle2 className="w-6 h-6" />
                      AI Analysis
                    </button>
                  )}
                  <button
                    onClick={() => setActiveTab('cv')}
                    className={`flex items-center gap-4 px-6 py-5 rounded-2xl text-base font-bold transition-all ${activeTab === 'cv' ? 'bg-violet-600 text-white shadow-xl shadow-violet-200 scale-[1.02]' : 'text-slate-600 hover:bg-slate-50 hover:text-violet-600'}`}
                  >
                    <FileText className="w-6 h-6" />
                    Generated CV
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('coverLetter');
                      if (!generatedCoverLetter && !isGeneratingExtra) handleGenerateExtras();
                    }}
                    className={`flex items-center gap-4 px-6 py-5 rounded-2xl text-base font-bold transition-all ${activeTab === 'coverLetter' ? 'bg-violet-600 text-white shadow-xl shadow-violet-200 scale-[1.02]' : 'text-slate-600 hover:bg-slate-50 hover:text-violet-600'}`}
                  >
                    <FileSignature className="w-6 h-6" />
                    Cover Letter
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('interview');
                      if (!generatedInterviewQuestions && !isGeneratingExtra) handleGenerateExtras();
                    }}
                    className={`flex items-center gap-4 px-6 py-5 rounded-2xl text-base font-bold transition-all ${activeTab === 'interview' ? 'bg-violet-600 text-white shadow-xl shadow-violet-200 scale-[1.02]' : 'text-slate-600 hover:bg-slate-50 hover:text-violet-600'}`}
                  >
                    <MessageSquare className="w-6 h-6" />
                    Interview Prep
                  </button>
                </div>

                {activeTab === 'cv' && (
                  <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 p-10">
                    <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.3em] mb-8">Templates</h3>
                    <div className="space-y-4">
                      {(['professional', 'minimalist', 'modern', 'executive', 'creative'] as Template[]).map(t => (
                        <button
                          key={t}
                          onClick={() => setSelectedTemplate(t)}
                          className={`w-full text-left px-6 py-5 rounded-2xl text-base font-bold capitalize transition-all border-2 ${selectedTemplate === t ? 'border-violet-600 bg-violet-50 text-violet-700 shadow-sm' : 'border-slate-50 text-slate-600 hover:border-slate-200 hover:bg-slate-50'}`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Main Content Area */}
              <div className="min-w-0">
                {activeTab === 'analysis' && analysis && (
                  <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 p-12 space-y-16">
                    <div className="grid grid-cols-1 gap-12">
                      <div className="bg-emerald-50/30 rounded-[2rem] p-10 border border-emerald-100/50">
                        <h2 className="text-3xl font-black text-slate-900 mb-8 flex items-center gap-4">
                          <div className="bg-emerald-500 p-2 rounded-xl">
                            <CheckCircle2 className="w-6 h-6 text-white" />
                          </div>
                          Strengths
                        </h2>
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {analysis.strengths.map((s, i) => (
                            <li key={i} className="flex items-start gap-4 text-slate-700 text-lg bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 mt-2.5 shrink-0" /> {s}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-rose-50/30 rounded-[2rem] p-10 border border-rose-100/50">
                        <h2 className="text-3xl font-black text-slate-900 mb-8 flex items-center gap-4">
                          <div className="bg-rose-500 p-2 rounded-xl">
                            <AlertCircle className="w-6 h-6 text-white" />
                          </div>
                          Areas for Improvement
                        </h2>
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {analysis.weaknesses.map((w, i) => (
                            <li key={i} className="flex items-start gap-4 text-slate-700 text-lg bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                              <span className="w-2 h-2 rounded-full bg-rose-500 mt-2.5 shrink-0" /> {w}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-violet-50/30 rounded-[2rem] p-10 border border-violet-100/50">
                        <h2 className="text-3xl font-black text-slate-900 mb-8 flex items-center gap-4">
                          <div className="bg-violet-500 p-2 rounded-xl">
                            <Sparkles className="w-6 h-6 text-white" />
                          </div>
                          What We Changed
                        </h2>
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {analysis.suggestions.map((s, i) => (
                            <li key={i} className="flex items-start gap-4 text-slate-700 text-lg bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                              <span className="w-2 h-2 rounded-full bg-violet-500 mt-2.5 shrink-0" /> {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <div className="pt-10 border-t border-slate-100 flex justify-center">
                      <Button onClick={() => setActiveTab('cv')} className="h-16 px-12 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xl shadow-xl shadow-violet-200">View Improved CV</Button>
                    </div>
                  </div>
                )}

                {activeTab === 'cv' && (
                  <div className="space-y-10">
                    {/* The printable area */}
                    <div className="bg-slate-100/50 p-12 rounded-[3rem] border border-slate-200/50 overflow-x-auto">
                      <div ref={cvRef} className="cv-print-area w-[800px] bg-white shadow-2xl shadow-slate-300/30 mx-auto print:shadow-none print:m-0 print:p-0 rounded-sm">
                        <CVPreview data={generatedCV} template={selectedTemplate} />
                      </div>
                    </div>

                    <div className="flex justify-center gap-6 no-print">
                      <Button 
                        size="lg" 
                        onClick={() => handleDownloadPDF()} 
                        disabled={isDownloading}
                        className="rounded-2xl bg-violet-600 hover:bg-violet-700 text-white h-14 px-10 font-bold shadow-xl shadow-violet-200 border-0 transition-all hover:-translate-y-1"
                      >
                        {isDownloading ? (
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        ) : (
                          <Download className="w-5 h-5 mr-2" />
                        )}
                        {isDownloading ? 'Generating PDF...' : 'Download CV'}
                      </Button>
                    </div>
                  </div>
                )}

                {activeTab === 'coverLetter' && (
                  <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 p-16">
                    {isGeneratingExtra && !generatedCoverLetter ? (
                      <div className="flex flex-col items-center justify-center py-24 text-slate-500">
                        <div className="bg-violet-50 p-6 rounded-3xl mb-8">
                          <Sparkles className="w-12 h-12 animate-pulse text-violet-500" />
                        </div>
                        <p className="text-2xl font-black text-slate-900">Drafting a tailored cover letter...</p>
                        <p className="text-slate-500 mt-2">Our AI is matching your skills to the job description.</p>
                      </div>
                    ) : (
                      <div className="prose prose-slate max-w-none prose-p:leading-relaxed prose-p:text-xl prose-headings:font-black prose-a:text-violet-600 bg-slate-50/30 p-12 rounded-[2rem] border border-slate-100">
                        <ReactMarkdown>{generatedCoverLetter || ''}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'interview' && (
                  <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 p-16">
                    {isGeneratingExtra && !generatedInterviewQuestions ? (
                      <div className="flex flex-col items-center justify-center py-24 text-slate-500">
                        <div className="bg-violet-50 p-6 rounded-3xl mb-8">
                          <Sparkles className="w-12 h-12 animate-pulse text-violet-500" />
                        </div>
                        <p className="text-2xl font-black text-slate-900">Preparing interview questions...</p>
                        <p className="text-slate-500 mt-2">Generating the most likely questions you'll face.</p>
                      </div>
                    ) : (
                      <div className="space-y-12">
                        <div className="flex items-center justify-between mb-12">
                          <h2 className="text-4xl font-black text-slate-900">Interview Prep</h2>
                          <div className="bg-violet-100 text-violet-700 px-4 py-2 rounded-xl font-bold text-sm">
                            Top 5 Questions
                          </div>
                        </div>
                        <div className="space-y-8">
                          {generatedInterviewQuestions?.map((q, i) => (
                            <div key={i} className="bg-slate-50/50 rounded-[2rem] p-10 border border-slate-100 hover:border-violet-200 transition-colors group">
                              <h3 className="text-2xl font-black text-slate-900 mb-6 flex gap-5">
                                <span className="text-violet-600 bg-white w-10 h-10 rounded-xl shadow-sm flex items-center justify-center shrink-0">{i + 1}</span> 
                                {q.question}
                              </h3>
                              <div className="pl-14">
                                <p className="text-sm font-black text-violet-900 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                                  Suggested Strategy
                                </p>
                                <p className="text-slate-700 leading-relaxed text-xl font-medium">{q.suggestedAnswer}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

