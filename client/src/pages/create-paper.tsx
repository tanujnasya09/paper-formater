import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useOcrProcess, SUPPORTED_LANGUAGES, type LanguageCode, type OcrResponse } from "@/hooks/use-ocr";
import { useGeneratePaper } from "@/hooks/use-papers";
import { Layout } from "@/components/layout";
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
  Zap, Eye, Camera, Pencil, BookOpen, Zap as Lightning, Users
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { type QuestionItem } from "@shared/schema";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { parseOcrToQuestions, getConfidenceLabel } from "@/lib/ocr-parser";

type Step = "template" | "upload" | "ocr-preview" | "edit" | "overview" | "preview";

// Question Paper Templates
const TEMPLATES = [
  {
    id: "science",
    name: "Science (PCB)",
    description: "Physics, Chemistry, Biology",
    icon: "🧪",
    defaults: { subject: "Science", className: "12th" },
    color: "from-cyan-500 to-blue-500"
  },
  {
    id: "commerce",
    name: "Commerce",
    description: "Accounts, Economics, Business",
    icon: "💼",
    defaults: { subject: "Economics", className: "12th" },
    color: "from-green-500 to-emerald-500"
  },
  {
    id: "humanities",
    name: "Humanities",
    description: "History, Geography, Civics",
    icon: "📚",
    defaults: { subject: "History", className: "11th" },
    color: "from-purple-500 to-pink-500"
  },
  {
    id: "mathematics",
    name: "Mathematics",
    description: "Algebra, Geometry, Calculus",
    icon: "🔢",
    defaults: { subject: "Mathematics", className: "11th" },
    color: "from-orange-500 to-red-500"
  },
  {
    id: "languages",
    name: "Languages",
    description: "English, Hindi, Sanskrit",
    icon: "📖",
    defaults: { subject: "English", className: "10th" },
    color: "from-indigo-500 to-purple-500"
  },
  {
    id: "custom",
    name: "Custom",
    description: "Create your own template",
    icon: "✨",
    defaults: { subject: "Subject", className: "Class" },
    color: "from-gray-500 to-gray-600"
  }
];

export default function CreatePaper() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [step, setStep] = useState<Step>("template");
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [rawOcrText, setRawOcrText] = useState("");
  const [ocrResult, setOcrResult] = useState<OcrResponse | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>("en-IN");

  const [schoolName, setSchoolName] = useState("");
  const [examTitle, setExamTitle] = useState("Unit Test I");
  const [className, setClassName] = useState("");
  const [subject, setSubject] = useState("");
  const [generatedPdfUrl, setGeneratedPdfUrl] = useState<string | null>(null);

  const ocrMutation = useOcrProcess();
  const generateMutation = useGeneratePaper();

  const handleTemplateSelect = (templateId: string) => {
    const template = TEMPLATES.find(t => t.id === templateId);
    if (template) {
      setSelectedTemplate(templateId);
      setClassName(template.defaults.className);
      setSubject(template.defaults.subject);
      setStep("upload");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    try {
      const result = await ocrMutation.mutateAsync({ file, language: selectedLanguage });
      setOcrResult(result);
      setRawOcrText(result.text);
      setStep("ocr-preview");
      toast({ title: "Scan Complete ✓", description: "Review the extracted text below." });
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
    setQuestions((prev) => [...prev, ...parsed]);
    setStep("edit");
    toast({ title: `${parsed.length} questions detected`, description: "Review and edit before generating." });
  };

  const handleUpdateQuestion = (id: string, text: string) =>
    setQuestions((qs) => qs.map((q) => (q.id === id ? { ...q, text } : q)));

  const handleDeleteQuestion = (id: string) =>
    setQuestions((qs) => qs.filter((q) => q.id !== id));

  const handleAddQuestion = () =>
    setQuestions((qs) => [...qs, { id: Math.random().toString(36).slice(2, 11), text: "", type: "question", marks: 5 }]);

  const handlePreviewSubmit = () => {
    // Validate before moving to overview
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
        sections: [{ questions }],
      });
      setGeneratedPdfUrl(result.pdfUrl);
      setStep("preview");
      toast({ title: "Success!", description: "Your question paper is ready." });
    } catch (error: any) {
      toast({ title: "Generation Failed", description: error.message || "Something went wrong.", variant: "destructive" });
    }
  };

  const [, setLocation] = useLocation();
  if (!user) { setLocation("/auth"); return null; }

  const confidenceInfo = ocrResult ? getConfidenceLabel(ocrResult.confidence) : null;
  const totalMarks = questions.reduce((s, q) => s + (q.marks ?? 0), 0);
  const currentTemplate = TEMPLATES.find(t => t.id === selectedTemplate);

  return (
    <Layout>
      {/* ── Stepper ── */}
      {step !== "template" && (
        <div className="max-w-2xl mx-auto mb-10 px-4">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 right-0 top-5 h-px bg-border" />
            <motion.div
              className="absolute left-0 top-5 h-px bg-primary origin-left"
              initial={{ scaleX: 0 }}
              animate={{
                scaleX: step === "upload" ? 0 : step === "ocr-preview" ? 0.25 :
                  step === "edit" ? 0.5 : step === "overview" ? 0.75 : 1
              }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            />
            {[
              { s: "upload" as Step, label: "Scan", icon: Camera },
              { s: "edit" as Step, label: "Edit", icon: Pencil },
              { s: "overview" as Step, label: "Review", icon: Eye },
              { s: "preview" as Step, label: "Download", icon: Download },
            ].map(({ s, label, icon: Icon }) => {
              const steps: Step[] = ["upload", "ocr-preview", "edit", "overview", "preview"];
              const ci = steps.indexOf(step);
              const si = steps.indexOf(s);
              const done = ci > si;
              const active = ci === si || (step === "ocr-preview" && s === "upload");
              return (
                <div key={s} className="flex flex-col items-center gap-2 bg-background px-3 z-10">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 border-2",
                    done ? "bg-primary border-primary text-white" :
                      active ? "bg-primary border-primary text-white shadow-lg shadow-primary/30" :
                        "bg-background border-border text-muted-foreground"
                  )}>
                    {done ? <CheckCircle className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <span className={cn("text-xs font-semibold", active || done ? "text-primary" : "text-muted-foreground")}>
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
            className="max-w-5xl mx-auto px-4 py-8"
          >
            <div className="text-center mb-12">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
              >
                <h1 className="text-4xl md:text-5xl font-black mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Choose Your Template
                </h1>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                  Select a template to get started. We'll auto-fill the subject and class based on your choice.
                </p>
              </motion.div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {TEMPLATES.map((template, idx) => (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => handleTemplateSelect(template.id)}
                  className="group cursor-pointer"
                >
                  <Card className="overflow-hidden border-2 border-border/60 hover:border-primary/60 bg-card/40 backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 h-full relative p-6 flex flex-col rounded-3xl">
                    {/* Gradient background on hover */}
                    <div className={cn(
                      "absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-3xl",
                      `bg-gradient-to-br ${template.color}`
                    )} />

                    <div className="relative z-10">
                      <div className="text-6xl mb-4">{template.icon}</div>
                      <h3 className="text-xl font-bold mb-1.5 group-hover:text-primary transition-colors">
                        {template.name}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-6">
                        {template.description}
                      </p>

                      <div className="flex items-center justify-between pt-4 border-t border-border/30">
                        <span className="text-xs text-muted-foreground font-semibold">
                          {template.defaults.subject}
                        </span>
                        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* ── STEP 1: Upload ── */}
        {step === "upload" && (
          <motion.div key="upload"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
            className="max-w-2xl mx-auto space-y-4 px-4"
          >
            {/* Template Badge */}
            {currentTemplate && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/10 border border-primary/20"
              >
                <span className="text-2xl">{currentTemplate.icon}</span>
                <div className="flex-1">
                  <p className="font-semibold text-sm text-primary">{currentTemplate.name}</p>
                  <p className="text-xs text-muted-foreground">{currentTemplate.defaults.subject} • Class {currentTemplate.defaults.className}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setStep("template"); setSelectedTemplate(null); }}
                  className="text-xs"
                >
                  Change
                </Button>
              </motion.div>
            )}

            {/* Language Selector */}
            <div className="border border-border rounded-2xl p-5 bg-card">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
                <Globe className="w-3.5 h-3.5" /> Paper Language
              </p>
              <div className="flex flex-wrap gap-2">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => setSelectedLanguage(lang.code)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-sm font-medium transition-all border",
                      selectedLanguage === lang.code
                        ? "bg-primary text-white border-primary shadow-sm"
                        : "bg-background border-border text-muted-foreground hover:border-primary/50"
                    )}
                  >
                    {lang.nativeLabel} <span className="text-xs opacity-60 ml-1">{lang.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Upload Zone */}
            <div className="relative border-2 border-dashed border-border rounded-2xl bg-card hover:border-primary/50 transition-colors duration-300 group">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                disabled={ocrMutation.isPending}
              />
              <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
                <div className={cn(
                  "w-16 h-16 rounded-2xl flex items-center justify-center mb-5 transition-all duration-300",
                  ocrMutation.isPending ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                )}>
                  {ocrMutation.isPending
                    ? <Loader2 className="w-8 h-8 animate-spin" />
                    : <Camera className="w-8 h-8" />
                  }
                </div>
                <h2 className="text-xl font-bold mb-2">
                  {ocrMutation.isPending ? "Scanning…" : "Upload Question Paper Photo"}
                </h2>
                <p className="text-sm text-muted-foreground mb-6 max-w-xs">
                  Take a clear photo of your handwritten or printed question paper.
                </p>
                <div className={cn(
                  "px-6 py-2.5 rounded-xl text-sm font-semibold transition-all border",
                  ocrMutation.isPending
                    ? "bg-muted text-muted-foreground border-border cursor-not-allowed"
                    : "bg-primary text-white border-primary shadow-sm group-hover:shadow-md"
                )}>
                  {ocrMutation.isPending ? "Processing…" : "Choose Photo"}
                </div>
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={() => setStep("edit")}
                className="text-sm text-muted-foreground hover:text-primary transition-colors font-medium"
              >
                Skip — create manually <ChevronRight className="inline w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}

        {/* ── STEP 2: OCR Preview ── */}
        {step === "ocr-preview" && (
          <motion.div key="ocr-preview"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
            className="max-w-2xl mx-auto space-y-4 px-4"
          >
            {/* Confidence Badge */}
            {confidenceInfo && ocrResult && (
              <div className={cn(
                "flex items-center justify-between px-4 py-3 rounded-xl border text-sm",
                confidenceInfo.color === "emerald" ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/30" :
                  confidenceInfo.color === "yellow" ? "bg-yellow-50 border-yellow-200 text-yellow-700 dark:bg-yellow-950/30" :
                    "bg-red-50 border-red-200 text-red-700 dark:bg-red-950/30"
              )}>
                <div className="flex items-center gap-2 font-medium">
                  {confidenceInfo.color === "emerald" ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                  {confidenceInfo.label}
                </div>
              </div>
            )}

            {/* Text Editor */}
            <div className="border border-border rounded-2xl bg-card overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-border bg-muted/30">
                <Sparkles className="w-4 h-4 text-primary" />
                <div>
                  <p className="text-sm font-semibold">Extracted Text</p>
                  <p className="text-xs text-muted-foreground">Review and fix any errors</p>
                </div>
              </div>
              <textarea
                value={rawOcrText}
                onChange={(e) => setRawOcrText(e.target.value)}
                className="w-full min-h-[360px] p-5 bg-transparent focus:outline-none text-sm leading-relaxed resize-none font-mono"
                placeholder="Extracted text will appear here…"
              />
            </div>

            <div className="flex items-center justify-between">
              <Button variant="ghost" size="sm" onClick={() => setStep("upload")}>
                <ArrowLeft className="w-4 h-4 mr-1.5" /> Retake
              </Button>
              <Button onClick={processRawOcr}>
                Parse Questions <ChevronRight className="w-4 h-4 ml-1.5" />
              </Button>
            </div>
          </motion.div>
        )}

        {/* ── STEP 3: Edit ── */}
        {step === "edit" && (
          <motion.div key="edit"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
            className="max-w-5xl mx-auto px-4 pb-20"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Sidebar — Paper Details */}
              <div className="lg:col-span-1">
                <div className="border border-border rounded-2xl bg-card p-5 sticky top-24 space-y-4">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                    <BookOpen className="w-3.5 h-3.5" /> Paper Details
                  </p>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1.5 block">School Name *</Label>
                      <Input value={schoolName} onChange={(e) => setSchoolName(e.target.value)} placeholder="St. Xavier's School" className="h-9 text-sm" />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1.5 block">Exam Name</Label>
                      <Input value={examTitle} onChange={(e) => setExamTitle(e.target.value)} placeholder="Unit Test I" className="h-9 text-sm" />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1.5 block">Class</Label>
                        <Input value={className} onChange={(e) => setClassName(e.target.value)} placeholder="10th" className="h-9 text-sm" />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1.5 block">Subject</Label>
                        <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Science" className="h-9 text-sm" />
                      </div>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="pt-3 border-t border-border space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Questions</span>
                      <span className="font-bold">{questions.length}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Total Marks</span>
                      <span className="font-bold">{totalMarks}</span>
                    </div>
                  </div>

                  <Button
                    className="w-full"
                    onClick={handlePreviewSubmit}
                    disabled={questions.length === 0 || !schoolName}
                  >
                    <Eye className="w-4 h-4 mr-2" /> Review & Generate
                  </Button>
                </div>
              </div>

              {/* Question List */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-lg">Questions</h3>
                    <p className="text-xs text-muted-foreground">Edit, reorder, or add questions</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleAddQuestion}>
                    <Plus className="w-4 h-4 mr-1.5" /> Add
                  </Button>
                </div>

                {questions.length === 0 ? (
                  <div className="border-2 border-dashed border-border rounded-2xl flex flex-col items-center justify-center py-16 text-center">
                    <Plus className="w-8 h-8 text-muted-foreground/30 mb-3" />
                    <p className="text-sm font-medium text-muted-foreground">No questions yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {questions.map((q, i) => (
                      <QuestionEditor key={q.id} index={i} question={q} onUpdate={handleUpdateQuestion} onDelete={handleDeleteQuestion} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── STEP 4: Overview/Review ── */}
        {step === "overview" && (
          <motion.div key="overview"
            initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}
            className="max-w-2xl mx-auto px-4 py-8"
          >
            <div className="space-y-6">
              {/* Header */}
              <div className="text-center mb-8">
                <motion.h2
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-3xl font-bold mb-2"
                >
                  Review Your Paper
                </motion.h2>
                <p className="text-muted-foreground">Everything looks good? Generate your PDF below.</p>
              </div>

              {/* Paper Summary Cards */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="grid grid-cols-2 gap-4 mb-6"
              >
                <Card className="p-4 border-border/60 bg-card/40 backdrop-blur-sm rounded-2xl">
                  <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold mb-1">School</p>
                  <p className="font-bold text-sm truncate">{schoolName}</p>
                </Card>
                <Card className="p-4 border-border/60 bg-card/40 backdrop-blur-sm rounded-2xl">
                  <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold mb-1">Exam</p>
                  <p className="font-bold text-sm truncate">{examTitle}</p>
                </Card>
                <Card className="p-4 border-border/60 bg-card/40 backdrop-blur-sm rounded-2xl">
                  <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold mb-1">Subject</p>
                  <p className="font-bold text-sm truncate">{subject}</p>
                </Card>
                <Card className="p-4 border-border/60 bg-card/40 backdrop-blur-sm rounded-2xl">
                  <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold mb-1">Class</p>
                  <p className="font-bold text-sm truncate">{className}</p>
                </Card>
              </motion.div>

              {/* Questions Summary */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="border border-border/60 rounded-2xl bg-card/40 backdrop-blur-sm p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary" />
                      Questions Summary
                    </h3>
                  </div>
                  <span className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-lg font-bold">
                    {questions.length} Questions • {totalMarks} Marks
                  </span>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {questions.map((q, i) => (
                    <div key={q.id} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors">
                      <span className="text-xs font-bold text-muted-foreground bg-muted px-2 py-1 rounded min-w-fit">Q{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm line-clamp-2 text-foreground">{q.text || "(Empty question)"}</p>
                      </div>
                      <span className="text-xs font-bold text-amber-600 bg-amber-500/10 px-2 py-1 rounded min-w-fit">
                        {q.marks} M
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex gap-3"
              >
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setStep("edit")}
                >
                  <Pencil className="w-4 h-4 mr-2" /> Edit Questions
                </Button>
                <Button
                  className="flex-1 shadow-lg shadow-primary/30"
                  onClick={handleGenerate}
                  disabled={generateMutation.isPending}
                >
                  {generateMutation.isPending
                    ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating…</>
                    : <><Lightning className="w-4 h-4 mr-2" /> Generate PDF</>
                  }
                </Button>
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* ── STEP 5: Final Preview ── */}
        {step === "preview" && (
          <motion.div key="preview"
            initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
            className="max-w-md mx-auto text-center space-y-6 py-10 px-4"
          >
            <motion.div
              initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", damping: 14, delay: 0.1 }}
              className="w-20 h-20 bg-emerald-500 text-white rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/25"
            >
              <CheckCircle className="w-10 h-10" />
            </motion.div>

            <div>
              <h2 className="text-2xl font-bold mb-1">Paper Ready!</h2>
              <p className="text-sm text-muted-foreground">Your question paper has been generated successfully.</p>
            </div>

            <div className="border border-border rounded-2xl bg-card p-6 text-left space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold mb-3">Paper Details</p>
              <DetailRow label="School" value={schoolName} />
              <DetailRow label="Exam" value={examTitle} />
              <DetailRow label="Subject" value={subject} />
              <DetailRow label="Class" value={className} />
              <DetailRow label="Questions" value={`${questions.length}`} />
              <DetailRow label="Total Marks" value={`${totalMarks}`} />
            </div>

            <Button
              size="lg"
              className="w-full shadow-lg shadow-primary/30"
              onClick={() => window.open(generatedPdfUrl!, "_blank")}
            >
              <Download className="w-4 h-4 mr-2" /> Download PDF
            </Button>

            <div className="flex gap-3">
              <Link href="/dashboard" className="flex-1">
                <Button variant="outline" className="w-full">Dashboard</Button>
              </Link>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setStep("template");
                  setQuestions([]);
                  setGeneratedPdfUrl(null);
                  setOcrResult(null);
                  setSelectedTemplate(null);
                  setSchoolName("");
                  setExamTitle("Unit Test I");
                }}
              >
                New Paper
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}