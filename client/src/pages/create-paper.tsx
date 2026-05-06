import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useOcrProcess, SUPPORTED_LANGUAGES, type LanguageCode, type OcrResponse } from "@/hooks/use-ocr";
import { useGeneratePaper } from "@/hooks/use-papers";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { QuestionEditor } from "@/components/question-editor";
import {
  Loader2, UploadCloud, ChevronRight, Plus, CheckCircle,
  FileText, ArrowLeft, Download, Info, Sparkles,
  Image as ImageIcon, School, AlertTriangle, Globe,
  Zap, Camera, Pencil, BookOpen, Zap as Lightning, Users,
  Trash2, Search, Filter, Star, Target, Eye, FolderIcon, PanelLeftClose, PanelLeftOpen, ChevronRightIcon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { type QuestionItem } from "@shared/schema";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { parseOcrToQuestions, getConfidenceLabel } from "@/lib/ocr-parser";
import { TemplatePreviewDialog } from "@/components/template-preview-dialog";
import { RESTRICTIONS } from "@shared/plans";

type Step = "template" | "method" | "upload" | "ocr-preview" | "edit" | "overview" | "preview";

// Question Paper Templates
import { TEMPLATES } from "@/lib/templates-data";

export default function CreatePaper() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [params] = useLocation();
  const [location, setLocation] = useLocation();

  const [step, setStep] = useState<Step>("template");
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [rawOcrText, setRawOcrText] = useState("");
  const [ocrResult, setOcrResult] = useState<OcrResponse | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>("en-IN");

  const [schoolName, setSchoolName] = useState("");
  const [examTitle, setExamTitle] = useState("Annual Examination 2024-25");
  const [className, setClassName] = useState("");
  const [subject, setSubject] = useState("");
  const [time, setTime] = useState("3 Hours");
  const [instructionsText, setInstructionsText] = useState("1. All questions are compulsory.\n2. Figures to the right indicate full marks.");
  const [generatedPdfUrl, setGeneratedPdfUrl] = useState<string | null>(null);
  const [schoolLogo, setSchoolLogo] = useState<string | null>(null);

  const [previewTemplate, setPreviewTemplate] = useState<any | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const restriction = user?.isPremium ? RESTRICTIONS.paid : RESTRICTIONS.free;

  const ocrMutation = useOcrProcess();
  const generateMutation = useGeneratePaper();

  // Handle template or Batch AI result from URL if present
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const templateId = searchParams.get('template');
    const jobId = searchParams.get('jobId');

    if (jobId) {
      // Fetch structured data from batch job
      const fetchBatchData = async () => {
        try {
          const res = await fetch(`/api/ocr/batch/${jobId}`);
          if (res.ok) {
            const data = await res.json();
            if (data.structuredData) {
              const s = data.structuredData;
              setSchoolName(s.schoolName || "");
              setExamTitle(s.examName || "Annual Examination 2024-25");
              setClassName(s.class || "");
              setSubject(s.subject || "");

              const flattenedQuestions: QuestionItem[] = [];
              s.sections?.forEach((section: any) => {
                if (section.title) {
                  flattenedQuestions.push({
                    id: Math.random().toString(36).slice(2, 11),
                    text: section.title,
                    type: 'section_header' as any,
                    marks: 0
                  });
                }
                section.questions?.forEach((q: any) => {
                  flattenedQuestions.push({
                    id: Math.random().toString(36).slice(2, 11),
                    text: q.text,
                    type: q.type || 'question',
                    marks: q.marks || 5
                  });
                });
              });

              setQuestions(flattenedQuestions);
              setStep("edit"); // Jump straight to edit
              toast({ title: "AI Build Complete", description: "Batch results structured into your paper." });
            }
          }
        } catch (err) {
          console.error("Failed to load batch data", err);
        }
      };
      fetchBatchData();
    } else if (templateId) {
      const template = TEMPLATES.find(t => t.id === templateId) || TEMPLATES[0];
      handleTemplateSelect(template.id);
    }
  }, []);

  const handleTemplateSelect = (templateId: string) => {
    const template = TEMPLATES.find(t => t.id === templateId);
    if (template) {
      setSelectedTemplate(templateId);
      setClassName(template.defaults?.className || "");
      setSubject(template.defaults?.subject || "");

      // Use predefined sections to generate Section Header + Questions
      const initialQuestions: QuestionItem[] = [];
      template.sections?.forEach(s => {
        // 1. Section Header Card
        initialQuestions.push({
          id: Math.random().toString(36).slice(2, 11),
          text: s.title,
          type: "section_header",
          marks: 0
        });

        // 2. Child Question Card
        initialQuestions.push({
          id: Math.random().toString(36).slice(2, 11),
          text: "",
          type: s.type as any,
          marks: s.marks ? Math.floor(s.marks / (s.count || 1)) : 1
        });
      });

      setQuestions(initialQuestions);
      setStep("method");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    const files = Array.from(e.target.files);
    let combinedText = "";
    
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        toast({ title: `Scanning page ${i + 1} of ${files.length}...`, description: "Please hold on." });
        const result = await ocrMutation.mutateAsync({ file, language: selectedLanguage });
        combinedText += result.text + "\n\n";
        setOcrResult(result); // Keeps the last result's metadata (engine, confidence)
      }

      setRawOcrText(combinedText.trim());
      setStep("ocr-preview");
      toast({ title: "Scan Complete ✓", description: `Successfully processed ${files.length} page(s).` });
    } catch (error: any) {
      toast({
        title: "Scan Failed",
        description: error.message || "Could not read text from image.",
        variant: "destructive",
      });
    }
  };

  const processRawOcr = () => {
    const { questions: parsed } = parseOcrToQuestions(rawOcrText);
    if (parsed.length === 0) {
      toast({ title: "No questions detected", description: "Try editing the text manually.", variant: "destructive" });
      return;
    }
    setQuestions(parsed);
    setStep("edit");
    toast({ title: `${parsed.length} questions detected`, description: "Review and edit before generating." });
  };

  const handleUpdateQuestion = (id: string, updates: Partial<QuestionItem>) =>
    setQuestions((qs) => qs.map((q) => (q.id === id ? { ...q, ...updates } : q)));

  const handleDeleteQuestion = (id: string) =>
    setQuestions((qs) => qs.filter((q) => q.id !== id));

  const handleAddQuestion = () =>
    setQuestions((qs) => [...qs, { id: Math.random().toString(36).slice(2, 11), text: "", type: "question", marks: 1 }]);

  const handleAddSection = () =>
    setQuestions((qs) => [...qs, { id: Math.random().toString(36).slice(2, 11), text: "", type: "section_header", marks: 0 }]);

  const handlePreviewSubmit = () => {
    if (!schoolName.trim()) {
      toast({ title: "Missing info", description: "Please enter school name", variant: "destructive" });
      return;
    }
    if (questions.length === 0) {
      toast({ title: "No questions", description: "Please add at least one question", variant: "destructive" });
      return;
    }
    setStep("overview");
  };

  const handleGenerate = async () => {
    if (!user) return;
    try {
      const result = await generateMutation.mutateAsync({
        schoolName, examName: examTitle, class: className, subject,
        maxMarks: totalMarks,
        time,
        instructions: instructionsText.split("\n").map(s => s.trim()).filter(Boolean),
        schoolLogo: schoolLogo || undefined,
        sections: [{ questions }],
      });
      setGeneratedPdfUrl(result.pdfUrl);
      setStep("preview");
      toast({ title: "Paper Ready!", description: "High-quality PDF generated successfully." });
    } catch (error: any) {
      toast({ title: "Generation Failed", description: error.message || "Something went wrong.", variant: "destructive" });
    }
  };

  if (!user) { setLocation("/auth"); return null; }

  const confidenceInfo = ocrResult ? getConfidenceLabel(ocrResult.confidence) : null;
  const totalMarks = questions.reduce((s, q) => s + (q.marks ?? 0), 0);
  const currentTemplate = TEMPLATES.find(t => t.id === selectedTemplate);

  return (
    <DashboardLayout>
      {/* ── Progress Stepper ── */}
      {step !== "template" && (
        <div className="max-w-4xl mx-auto mb-16">
          <div className="flex items-center justify-between relative">
            {/* Progress Bar Background */}
            <div className="absolute left-0 right-0 top-6 h-[2px] bg-slate-200" />
            {/* Active Progress Bar */}
            <motion.div
              className="absolute left-0 top-6 h-[2px] bg-primary origin-left"
              initial={{ scaleX: 0 }}
              animate={{
                scaleX: step === "method" ? 0.15 : step === "upload" ? 0.3 : step === "ocr-preview" ? 0.45 :
                  step === "edit" ? 0.65 : step === "overview" ? 0.85 : 1
              }}
              transition={{ duration: 0.6, ease: "circOut" }}
            />

            {[
              { s: "method" as Step, label: "Method", icon: Zap },
              { s: "upload" as Step, label: "AI Scan", icon: Camera },
              { s: "edit" as Step, label: "Refine", icon: Pencil },
              { s: "overview" as Step, label: "Verify", icon: Eye },
              { s: "preview" as Step, label: "Done", icon: Download },
            ].map(({ s, label, icon: Icon }) => {
              const steps: Step[] = ["method", "upload", "ocr-preview", "edit", "overview", "preview"];
              const ci = steps.indexOf(step);
              const si = steps.indexOf(s);
              const done = ci > si;
              const active = ci === si || (step === "ocr-preview" && s === "upload");
              return (
                <div key={s} className="flex flex-col items-center gap-3 bg-[#F8FAFC] px-4 z-10">
                  <motion.div
                    initial={false}
                    animate={active ? { scale: 1.1 } : { scale: 1 }}
                    className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 border-2 shadow-sm",
                      done ? "bg-primary border-primary text-white" :
                        active ? "bg-white border-primary text-primary shadow-xl shadow-primary/20" :
                          "bg-white border-slate-200 text-slate-400"
                    )}>
                    {done ? <CheckCircle className="w-6 h-6" /> : <Icon className="w-5 h-5" />}
                  </motion.div>
                  <span className={cn("text-[10px] font-black uppercase tracking-widest", active || done ? "text-primary" : "text-slate-400")}>
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">

        {/* ── STEP 0: Template Selection ── */}
        {step === "template" && (
          <motion.div key="template"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="flex flex-col gap-10"
          >
            <div className="text-center relative py-12">
              <div className="absolute inset-0 bg-grid opacity-[0.02] -z-10" />
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 rounded-full blur-[100px] -z-10" />
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 text-primary text-[10px] font-bold uppercase tracking-widest mb-4 border border-primary/10">
                <Sparkles className="w-3 h-3 fill-primary" />
                Premium Layouts
              </div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 leading-tight">Choose A Template</h1>
              <p className="text-slate-500 font-normal text-lg max-w-2xl mx-auto mt-2">Select a board-compliant layout to start. Every template is auto-configurable to your needs.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
              {TEMPLATES.map((template, idx) => (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="group cursor-pointer flex flex-col h-full"
                >
                  <Card className="relative h-full overflow-hidden border-slate-200 bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1 border-b-4 border-b-transparent hover:border-b-primary/40">
                    <div className="h-48 overflow-hidden relative" onClick={() => handleTemplateSelect(template.id)}>
                      <img src={template.image} alt={template.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                      <div className="absolute bottom-4 left-4">
                        <span className="text-white font-black text-2xl drop-shadow-lg">{template.icon}</span>
                      </div>
                      <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                        <Button
                          type="button"
                          className="h-11 rounded-2xl font-black bg-white text-primary hover:bg-slate-50 gap-2 shadow-2xl scale-90 group-hover:scale-100 transition-transform"
                        >
                          Use Template
                        </Button>
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-primary transition-colors">{template.name}</h3>
                      <p className="text-slate-500 text-sm font-normal leading-relaxed mb-6">{template.description}</p>
                      <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-[10px] font-bold text-primary uppercase tracking-widest h-auto p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewTemplate(template);
                            setIsPreviewOpen(true);
                          }}
                        >
                          <Eye className="w-3.5 h-3.5 mr-1" /> Preview Design
                        </Button>
                        <ChevronRight className="w-4 h-4 text-primary group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}

              <Card className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 hover:bg-white hover:border-primary/40 transition-all cursor-pointer h-full min-h-[300px] text-center" onClick={() => handleTemplateSelect("custom")}>
                <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center mb-4 shadow-lg border border-slate-100">
                  <Plus className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Custom Layout</h3>
                <p className="text-slate-500 text-xs font-normal mt-1">Start with a blank canvas</p>
              </Card>
            </div>
          </motion.div>
        )}

        {/* ── STEP 1: Method Choice ── */}
        {step === "method" && (
          <motion.div key="method"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="max-w-4xl mx-auto flex flex-col items-center gap-10"
          >
            <div className="text-center relative py-12">
              <div className="absolute inset-0 bg-grid opacity-[0.02] -z-10" />
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 rounded-full blur-[100px] -z-10" />
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">How would you like to build?</h2>
              <p className="text-slate-500 font-normal">Choose an automated AI scan or manual construction.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
              <Card
                onClick={() => {
                  setStep("upload");
                }}
                className="p-10 border-slate-200 bg-white rounded-xl shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 cursor-pointer group text-center flex flex-col items-center relative overflow-hidden"
              >
                <div className="w-20 h-20 rounded-2xl bg-primary/5 text-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 border border-primary/10">
                  <Camera className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">Sarvam AI Scanner</h3>
                <p className="text-slate-500 font-normal mb-8">Scan handwritten or printed papers. High-accuracy extraction for Hindi, English & Maths.</p>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-bold uppercase tracking-widest mb-6">
                  <CheckCircle className="w-3 h-3" /> Full Accuracy Included
                </div>
                <Button className="w-full h-11 rounded-lg font-bold bg-slate-900 text-white hover:bg-slate-800 shadow-sm">Select Scanner</Button>
              </Card>

              <Card
                onClick={() => setStep("edit")}
                className="p-10 border-slate-200 bg-white rounded-xl shadow-sm hover:shadow-xl hover:shadow-slate-900/5 transition-all duration-500 cursor-pointer group text-center flex flex-col items-center"
              >
                <div className="w-20 h-20 rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 border border-slate-100">
                  <Pencil className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">Manual Builder</h3>
                <p className="text-slate-500 font-normal mb-8">Type questions yourself. Best for creating fresh exams from scratch with our editor.</p>
                <Button variant="outline" className="w-full h-11 rounded-lg border-slate-200 font-semibold text-slate-700">Start From Blank</Button>
              </Card>
            </div>

            <Button variant="ghost" className="font-bold text-slate-400" onClick={() => setStep("template")}>
              <ArrowLeft className="w-4 h-4 mr-2" /> Change Template
            </Button>
          </motion.div>
        )}

        {/* ── STEP 2: Upload ── */}
        {step === "upload" && (
          <motion.div key="upload"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
            className="max-w-2xl mx-auto space-y-8"
          >
            {/* Header */}
            <div className="text-center">
              <h2 className="text-3xl font-black font-display text-slate-900 mb-2">Upload Paper Photo</h2>
              <p className="text-slate-500 font-medium">Take a clear picture for high-accuracy extraction.</p>
            </div>

            {/* Language & Template Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Scan Language</p>
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value as LanguageCode)}
                    className="text-sm font-bold bg-transparent outline-none cursor-pointer text-slate-900"
                  >
                    {SUPPORTED_LANGUAGES.map(l => (
                      <option key={l.code} value={l.code}>{l.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xl">
                  {currentTemplate?.icon || "📄"}
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Template</p>
                  <p className="text-sm font-bold text-slate-900">{currentTemplate?.name || "Custom"}</p>
                </div>
              </div>
            </div>

            {/* Upload Zone */}
            <div className="relative border-2 border-dashed border-slate-200 rounded-xl bg-white hover:border-primary/50 transition-all duration-500 group overflow-hidden shadow-sm">
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                disabled={ocrMutation.isPending}
              />
              <div className="flex flex-col items-center justify-center py-16 px-8 text-center transition-all duration-500">
                <div className={cn(
                  "w-20 h-20 rounded-2xl flex items-center justify-center mb-6 shadow-sm transition-all duration-500",
                  ocrMutation.isPending ? "bg-primary text-white" : "bg-slate-50 text-slate-300 group-hover:bg-primary group-hover:text-white"
                )}>
                  {ocrMutation.isPending
                    ? <Loader2 className="w-10 h-10 animate-spin" />
                    : <Camera className="w-10 h-10" />
                  }
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2 tracking-tight">
                  {ocrMutation.isPending ? "Analysing Script…" : "Select Image"}
                </h3>
                <p className="text-slate-500 font-normal text-sm mb-4 max-w-xs">
                  {ocrMutation.isPending ? "Extracting text using Sarvam AI OCR. Please hold on." : "Click or drag to upload your paper script photo(s)."}
                </p>
                <div className="bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-bold px-3 py-2 rounded-lg mb-8 max-w-xs flex items-center gap-2 text-left">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <p><strong>Disclaimer:</strong> One page per image only. No side-by-side pages.</p>
                </div>
                <div className={cn(
                  "h-11 px-8 rounded-lg flex items-center justify-center gap-2 font-bold text-xs uppercase tracking-widest border transition-all duration-300",
                  ocrMutation.isPending
                    ? "bg-slate-50 text-slate-400 border-slate-200"
                    : "bg-slate-900 text-white border-slate-900 shadow-sm"
                )}>
                  {ocrMutation.isPending ? "Working..." : "Browse Files"}
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <button
                onClick={() => setStep("method")}
                className="flex items-center gap-2 text-sm text-slate-400 hover:text-primary transition-colors font-bold"
              >
                <ArrowLeft className="w-4 h-4" /> Go Back
              </button>
            </div>
          </motion.div>
        )}

        {/* ── STEP 3: OCR Preview ── */}
        {step === "ocr-preview" && (
          <motion.div key="ocr-preview"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
            className="max-w-4xl mx-auto flex flex-col gap-8"
          >
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">Review AI Extraction</h2>
              <p className="text-slate-500 font-normal">We've extracted the following text. Please fix any typos.</p>
            </div>

            {/* Confidence Badge */}
            {confidenceInfo && (
              <div className={cn(
                "flex items-center justify-between px-6 py-4 rounded-xl border shadow-sm",
                confidenceInfo.color === "emerald" ? "bg-emerald-50 border-emerald-100 text-emerald-700" :
                  confidenceInfo.color === "yellow" ? "bg-amber-50 border-amber-100 text-amber-700" :
                    "bg-red-50 border-red-100 text-red-700"
              )}>
                <div className="flex items-center gap-3 font-bold">
                  {confidenceInfo.color === "emerald" ? <CheckCircle className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                  <div>
                    <p className="leading-none mb-1">{confidenceInfo.label}</p>
                    <p className="text-[10px] font-medium opacity-70">AI confidence score for this scan</p>
                  </div>
                </div>
              </div>
            )}

            {/* Text Editor */}
            <Card className="border-slate-200 bg-white rounded-xl shadow-sm overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <div>
                    <h4 className="text-lg font-bold text-slate-900">Extracted Data</h4>
                    <p className="text-xs text-slate-500 font-normal">Raw text output</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => setStep("upload")} className="rounded-xl font-bold h-10 border-slate-200">
                  <Camera className="w-4 h-4 mr-2" /> Rescan
                </Button>
              </div>
              <textarea
                value={rawOcrText}
                onChange={(e) => setRawOcrText(e.target.value)}
                className="w-full min-h-[400px] p-8 bg-transparent focus:outline-none text-slate-700 leading-relaxed resize-none font-mono text-base"
                placeholder="Scan results will appear here..."
              />
              <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end">
                <Button onClick={processRawOcr} size="lg" className="h-12 px-8 rounded-lg font-bold shadow-sm gap-2">
                  <span>Confirm Questions</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          </motion.div>
        )}

        {/* ── STEP 4: Refine/Edit ── */}
        {step === "edit" && (
          <motion.div key="edit"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
            className="flex flex-col gap-10 pb-20"
          >
            <div className="flex flex-col md:flex-row justify-between items-end gap-6">
              <div className="space-y-1">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 leading-none">Refine Questions</h2>
                <p className="text-slate-500 font-normal">Fine-tune your exam with our smart editor.</p>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="outline" className="h-10 rounded-lg border-slate-200 font-semibold" onClick={() => setStep("method")}>
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button onClick={handlePreviewSubmit} className="h-10 rounded-lg font-bold px-6 shadow-sm">
                  Next: Final Review <ChevronRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

              {/* Sidebar — Paper Details */}
              <div className={cn("lg:col-span-4", isSidebarCollapsed && "hidden")}>
                <Card className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sticky top-24 space-y-6">
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 mb-2">
                        <School className="w-4 h-4 text-slate-500" />
                        <h4 className="text-sm font-semibold text-slate-700">Exam Identity</h4>
                      </div>
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium text-slate-500">Institute Name <span className="text-red-500">*</span></Label>
                          <Input value={schoolName} onChange={(e) => setSchoolName(e.target.value)} placeholder="e.g. Modern School" className="h-10 border-slate-200 rounded-md bg-white shadow-sm focus:ring-slate-100" />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium text-slate-500">Exam Header <span className="text-red-500">*</span></Label>
                          <Input value={examTitle} onChange={(e) => setExamTitle(e.target.value)} placeholder="e.g. Semester 1" className="h-10 border-slate-200 rounded-md bg-white shadow-sm focus:ring-slate-100" />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-slate-100">
                      <div className="flex items-center gap-2 mb-2">
                        <BookOpen className="w-4 h-4 text-slate-500" />
                        <h4 className="text-sm font-semibold text-slate-700">Subject Details</h4>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium text-slate-500">Class <span className="text-red-500">*</span></Label>
                          <Input value={className} onChange={(e) => setClassName(e.target.value)} placeholder="10th" className="h-10 border-slate-200 rounded-md bg-white shadow-sm focus:ring-slate-100" />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium text-slate-500">Subject <span className="text-red-500">*</span></Label>
                          <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Biology" className="h-10 border-slate-200 rounded-md bg-white shadow-sm focus:ring-slate-100" />
                        </div>
                      </div>

                      <div className="space-y-4 mt-2">
                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium text-slate-500">Time Limit</Label>
                          <Input value={time} onChange={(e) => setTime(e.target.value)} placeholder="3 Hours" className="h-10 border-slate-200 rounded-md bg-white shadow-sm focus:ring-slate-100" />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium text-slate-500">Instructions (Multiline)</Label>
                          <textarea
                            value={instructionsText}
                            onChange={(e) => setInstructionsText(e.target.value)}
                            placeholder="General Instructions..."
                            className="w-full h-24 p-3 border border-slate-200 rounded-md bg-white shadow-sm focus:outline-none focus:ring-4 focus:ring-slate-100 text-sm font-normal resize-none"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-slate-100">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <ImageIcon className="w-4 h-4 text-slate-500" />
                          <h4 className="text-sm font-semibold text-slate-700">Branding</h4>
                        </div>
                      </div>
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              const file = e.target.files[0];
                              const reader = new FileReader();
                              reader.onload = (evt) => {
                                setSchoolLogo(evt.target?.result as string);
                                toast({ title: "Logo Added!", description: "School logo successfully loaded." });
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="absolute inset-0 opacity-0 cursor-pointer z-10 w-full h-full"
                        />
                        <div className={cn(
                          "w-full h-24 border border-dashed rounded-md flex flex-col items-center justify-center transition-all bg-slate-50 hover:bg-slate-100 border-slate-300",
                          schoolLogo && "border-slate-300 bg-white"
                        )}>
                          {schoolLogo ? (
                            <div className="flex flex-col items-center gap-2">
                              <img src={schoolLogo} alt="Logo" className="w-10 h-10 object-contain rounded border border-slate-200 bg-white" />
                              <span className="text-xs font-medium text-slate-600">Change Logo</span>
                            </div>
                          ) : (
                            <>
                              <UploadCloud className="w-5 h-5 text-slate-400 mb-2" />
                              <span className="text-xs font-medium text-slate-600 mb-1">Click to Upload School Logo</span>
                              <span className="text-[10px] text-slate-400 font-normal">JPEG or PNG (Max 2MB)</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-50">
                    <div className="bg-slate-50 flex flex-col gap-3 p-5 rounded-3xl">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Marks</span>
                        <span className="text-xl font-black text-slate-900">{totalMarks}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Question Count</span>
                        <span className="text-sm font-black text-slate-900">{questions.length}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Question List */}
              <div className={cn(isSidebarCollapsed ? "lg:col-span-12" : "lg:col-span-8", "space-y-6")}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <Button
                      onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                      variant="outline"
                      size="icon"
                      className="rounded-lg h-9 w-9 border-slate-200 text-slate-500 hover:bg-slate-50 font-bold"
                    >
                      {isSidebarCollapsed ? <ChevronRightIcon className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
                    </Button>
                    <h3 className="text-2xl font-bold tracking-tight text-slate-900">Exam Sections</h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button
                      onClick={handleAddSection}
                      variant="outline"
                      className="rounded-lg h-9 px-4 gap-2 border-primary/20 text-primary hover:bg-primary/5 font-semibold text-xs uppercase tracking-wider"
                    >
                      <Plus className="w-4 h-4" /> Add Section
                    </Button>
                    <Button
                      onClick={() => {
                        if (questions.length >= restriction.maxQuestions) {
                          toast({
                            title: "Limit Reached",
                            description: `Your plan allows max ${restriction.maxQuestions} questions per paper.`,
                            variant: "destructive"
                          });
                          return;
                        }
                        handleAddQuestion();
                      }}
                      className="rounded-lg h-9 px-4 gap-2 bg-slate-900 hover:bg-slate-800 text-white shadow-sm font-semibold text-xs uppercase tracking-wider"
                    >
                      <Plus className="w-4 h-4" /> Add Question
                    </Button>
                  </div>
                </div>

                {questions.length === 0 ? (
                  <div className="border-2 border-dashed border-slate-200 rounded-[2.5rem] flex flex-col items-center justify-center py-32 text-center bg-slate-50/50">
                    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mb-6 shadow-xl border border-slate-100">
                      <Plus className="w-10 h-10 text-slate-300" />
                    </div>
                    <p className="text-lg font-black font-display text-slate-900">No questions yet</p>
                    <p className="text-slate-500 text-sm mt-1 mb-8">Click 'Add Question' or go back to scan.</p>
                    <Button onClick={handleAddQuestion} variant="outline" className="border-slate-200 rounded-xl font-bold">New Question</Button>
                  </div>
                ) : (
                  <div className="space-y-10">
                    {(() => {
                      const groupedSections: { section: QuestionItem | null; questions: QuestionItem[] }[] = [];
                      let currentSection: { section: QuestionItem | null; questions: QuestionItem[] } = { section: null, questions: [] };

                      questions.forEach((q) => {
                        if (q.type === "section_header") {
                          if (currentSection.section || currentSection.questions.length > 0) {
                            groupedSections.push(currentSection);
                          }
                          currentSection = { section: q, questions: [] };
                        } else {
                          currentSection.questions.push(q);
                        }
                      });

                      if (currentSection.section || currentSection.questions.length > 0) {
                        groupedSections.push(currentSection);
                      }

                      return groupedSections.map((group, groupIdx) => (
                        <Card key={group.section?.id || `section-${groupIdx}`} className="border border-slate-200 bg-white rounded-[2.5rem] shadow-sm p-8 space-y-6">
                          {/* Section Header */}
                          {group.section ? (
                            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
                              <div className="flex-1 flex flex-col gap-1.5">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-primary/10 text-primary font-black text-[10px] uppercase tracking-widest border border-primary/20 w-fit">
                                  Section Header
                                </span>
                                <Input
                                  value={group.section.text}
                                  onChange={(e) => handleUpdateQuestion(group.section!.id, { text: e.target.value })}
                                  className="text-lg md:text-xl font-bold text-slate-800 tracking-tight border-0 focus-visible:ring-0 bg-transparent p-0 placeholder:text-slate-400"
                                  placeholder="e.g. Section A: Multiple Choice Questions"
                                />
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-slate-400 hover:text-destructive transition-colors h-11 w-11 rounded-xl"
                                onClick={() => handleDeleteQuestion(group.section!.id)}
                              >
                                <Trash2 className="w-5 h-5" />
                              </Button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
                              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">General Questions</span>
                            </div>
                          )}

                          {/* Section Questions */}
                          <div className="space-y-6">
                            {group.questions.map((q, qIdx) => (
                              <div key={q.id} className="relative space-y-4">
                                <QuestionEditor
                                  index={qIdx}
                                  question={q}
                                  onUpdate={handleUpdateQuestion}
                                  onDelete={handleDeleteQuestion}
                                  isNested={true}
                                />
                              </div>
                            ))}
                          </div>

                          {/* Section Add Question */}
                          <Button
                            onClick={() => {
                              const lastInSec = group.questions[group.questions.length - 1] || group.section;
                              if (lastInSec) {
                                const idx = questions.findIndex(item => item.id === lastInSec.id);
                                const newQ: QuestionItem = { id: Math.random().toString(36).slice(2, 11), text: "", type: "question", marks: 1 };
                                setQuestions(qs => [...qs.slice(0, idx + 1), newQ, ...qs.slice(idx + 1)]);
                              } else {
                                handleAddQuestion();
                              }
                            }}
                            variant="outline"
                            className="w-full h-12 rounded-xl border-dashed border-2 hover:border-primary/40 hover:bg-primary/5 text-primary gap-2 font-bold mt-4"
                          >
                            <Plus className="w-4 h-4" /> Add Question to this Section
                          </Button>
                        </Card>
                      ));
                    })()}

                    <button
                      onClick={handleAddSection}
                      className="w-full h-24 border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center group hover:border-primary/40 hover:bg-primary/5 transition-all text-slate-300 hover:text-primary mt-10"
                    >
                      <Plus className="w-8 h-8 group-hover:scale-110 transition-transform mb-1" />
                      <span className="text-xs font-black uppercase tracking-widest">Append Next Section</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Sticky Bottom Bar for Next Step */}
            <motion.div 
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 bg-white/80 backdrop-blur-xl border border-slate-200/60 p-4 rounded-3xl shadow-2xl flex items-center gap-6 lg:hidden w-[90%] md:w-auto"
            >
              <div className="hidden md:flex flex-col">
                <span className="text-[10px] font-black uppercase text-slate-400">Total Marks</span>
                <span className="text-sm font-black text-slate-900">{totalMarks} Marks</span>
              </div>
              <div className="h-8 w-[1px] bg-slate-200 hidden md:block" />
              <Button onClick={handlePreviewSubmit} className="h-12 rounded-2xl font-black px-8 shadow-xl shadow-primary/20 flex-1 md:flex-none">
                Next: Final Review <ChevronRight className="ml-2 w-4 h-4" />
              </Button>
            </motion.div>

            {/* Desktop Sticky Bar (Only visible if sidebar is collapsed or on large screens) */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="fixed bottom-8 right-8 z-50 hidden lg:flex"
            >
               <Button onClick={handlePreviewSubmit} size="lg" className="h-16 rounded-2xl font-black px-10 shadow-2xl shadow-primary/30 gap-3 group">
                <span>Final Review</span>
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </motion.div>
          </motion.div>
        )}

        {/* ── STEP 5: Verify/Review ── */}
        {step === "overview" && (
          <motion.div key="overview"
            initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}
            className="max-w-4xl mx-auto flex flex-col gap-10"
          >
            {/* Header */}
            <div className="text-center space-y-2">
              <h2 className="text-4xl font-black font-display text-slate-900">Final Verification</h2>
              <p className="text-slate-500 font-medium">Please verify all details before we forge the final document.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Summary Info */}
              <Card className="md:col-span-1 p-8 border-slate-200/60 bg-white rounded-[2.5rem] shadow-sm flex flex-col h-fit">
                <h3 className="text-xl font-black font-display text-slate-900 mb-8 pb-4 border-b border-slate-50">Exam Profile</h3>
                <div className="space-y-6">
                  <ReviewItem label="Institute" value={schoolName} icon={School} />
                  <ReviewItem label="Header" value={examTitle} icon={FileText} />
                  <ReviewItem label="Subject" value={subject} icon={BookOpen} />
                  <ReviewItem label="Class" value={className} icon={Users} />
                  <ReviewItem label="Total Score" value={`${totalMarks} Marks`} icon={Target} />
                </div>
              </Card>

              {/* Questions List */}
              <Card className="md:col-span-2 p-8 border-slate-200/60 bg-white rounded-[2.5rem] shadow-sm flex flex-col">
                <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-50">
                  <h3 className="text-xl font-black font-display text-slate-900">Question Content</h3>
                  <span className="px-3 py-1.5 rounded-xl bg-primary/5 text-primary text-[10px] font-black uppercase tracking-widest leading-none">
                    {questions.length} Items
                  </span>
                </div>

                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 no-scrollbar">
                  {questions.map((q, i) => (
                    <div key={q.id} className="flex gap-4 p-5 rounded-3xl bg-slate-50/50 hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                      <div className="min-w-[36px] h-9 rounded-xl bg-white shadow-sm flex items-center justify-center font-black text-sm text-slate-400">
                        {i + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-slate-700 leading-relaxed font-medium">{q.text}</p>
                        <div className="flex gap-4 mt-3">
                          <span className="text-[10px] font-black uppercase text-slate-400">Marks: {q.marks}</span>
                          <span className="text-[10px] font-black uppercase text-slate-400">Type: {q.type}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-10 pt-8 border-t border-slate-50 flex gap-4">
                  <Button variant="outline" className="flex-1 h-14 rounded-2xl font-bold border-slate-200" onClick={() => setStep("edit")}>
                    <Pencil className="w-4 h-4 mr-2" /> Make Changes
                  </Button>
                  <Button
                    className="flex-[2] h-14 rounded-2xl font-black shadow-xl shadow-primary/25 text-lg"
                    onClick={handleGenerate}
                    disabled={generateMutation.isPending}
                  >
                    {generateMutation.isPending
                      ? <><Loader2 className="w-5 h-5 mr-3 animate-spin" /> Engraving PDF...</>
                      : <><Lightning className="w-5 h-5 mr-3 fill-white" /> Create Final Document</>
                    }
                  </Button>
                </div>
              </Card>
            </div>
          </motion.div>
        )}

        {/* ── STEP 6: Success ── */}
        {step === "preview" && (
          <motion.div key="preview"
            initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl mx-auto flex flex-col items-center gap-10"
          >
            <div className="text-center space-y-6">
              <motion.div
                initial={{ scale: 0, rotate: -15 }} animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", damping: 12, delay: 0.2 }}
                className="w-24 h-24 bg-emerald-500 text-white rounded-[2.5rem] flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/30"
              >
                <CheckCircle className="w-12 h-12" />
              </motion.div>
              <div className="space-y-2">
                <h2 className="text-4xl font-black font-display text-slate-900 leading-none">Document Ready!</h2>
                <p className="text-slate-500 font-medium text-lg">Your paper has been generated and is ready for use.</p>
              </div>
            </div>

            <Card className="w-full p-8 border-slate-200/60 bg-white rounded-[2.5rem] shadow-xl space-y-8">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-2xl p-5 flex flex-col gap-1">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">File Status</span>
                  <span className="text-emerald-500 font-bold flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Success
                  </span>
                </div>
                <div className="bg-slate-50 rounded-2xl p-5 flex flex-col gap-1">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Credits Spent</span>
                  <span className="text-slate-900 font-bold">1 Credit</span>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <Button
                  size="lg"
                  className="w-full h-16 rounded-[1.25rem] font-black shadow-2xl shadow-primary/20 text-lg gap-3"
                  onClick={() => window.open(generatedPdfUrl!, "_blank")}
                >
                  <Download className="w-5 h-5" /> Download PDF
                </Button>

                <Button
                  size="lg"
                  variant="outline"
                  disabled={!restriction.allowWordDownload}
                  className={cn(
                    "w-full h-14 rounded-xl font-bold text-base gap-3 border-slate-200 relative overflow-hidden shadow-sm",
                    !restriction.allowWordDownload && "opacity-60 cursor-not-allowed bg-slate-50"
                  )}
                  onClick={() => toast({ title: "Word Download", description: "Your Word (.docx) file is being prepared." })}
                >
                  <FileText className="w-5 h-5 text-blue-500" />
                  Download Word (.docx)
                  {!restriction.allowWordDownload && (
                    <div className="absolute top-2 right-2 bg-primary text-slate-900 text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tighter shadow-sm">
                      Pro Feature
                    </div>
                  )}
                </Button>
                <div className="flex gap-4">
                  <Button
                    variant="outline"
                    className="flex-1 h-11 rounded-lg border-slate-200 font-semibold text-slate-600"
                    onClick={() => setLocation("/dashboard")}
                  >
                    Return Home
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 h-11 rounded-lg border-slate-200 font-semibold text-slate-600"
                    onClick={() => {
                      setStep("template");
                      setQuestions([]);
                      setGeneratedPdfUrl(null);
                      setOcrResult(null);
                      setSelectedTemplate(null);
                    }}
                  >
                    Create Another
                  </Button>
                </div>
              </div>
            </Card>

            <p className="text-slate-400 font-medium text-sm">A copy has been saved to <Link href="/papers" className="text-primary font-bold hover:underline">My Papers</Link></p>
          </motion.div>
        )}
      </AnimatePresence>

      <TemplatePreviewDialog
        template={previewTemplate}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        onUse={() => {
          setIsPreviewOpen(false);
          handleTemplateSelect(previewTemplate.id);
        }}
      />
    </DashboardLayout>
  );
}

function ReviewItem({ label, value, icon: Icon }: any) {
  return (
    <div className="flex items-center gap-4 group">
      <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center group-hover:bg-primary/10 group-hover:text-primary transition-colors duration-300">
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1.5">{label}</p>
        <p className="text-sm font-bold text-slate-900 leading-none">{value}</p>
      </div>
    </div>
  );
}