import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useOcrProcess } from "@/hooks/use-ocr";
import { useGeneratePaper } from "@/hooks/use-papers";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { QuestionEditor } from "@/components/question-editor";
import { Loader2, UploadCloud, ChevronRight, Plus, CheckCircle, FileText, ArrowLeft, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { type QuestionItem } from "@shared/schema";
import { Link } from "wouter";

type Step = "upload" | "ocr-preview" | "edit" | "preview";

export default function CreatePaper() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("upload");
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [rawOcrText, setRawOcrText] = useState("");
  
  // Form State
  const [schoolName, setSchoolName] = useState("");
  const [examTitle, setExamTitle] = useState("Unit Test I");
  const [className, setClassName] = useState("10th");
  const [subject, setSubject] = useState("Science");
  const [generatedPdfUrl, setGeneratedPdfUrl] = useState<string | null>(null);

  // Mutations
  const ocrMutation = useOcrProcess();
  const generateMutation = useGeneratePaper();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    const file = e.target.files[0];
    
    try {
      const result = await ocrMutation.mutateAsync(file);
      setRawOcrText(result.text);
      setStep("ocr-preview");
      toast({ title: "Scan Complete", description: "Review and refine the extracted text." });
    } catch (error) {
      toast({ title: "Scan Failed", description: "Could not read text from image. Please try again.", variant: "destructive" });
    }
  };

  const processRawOcr = () => {
    // Simple logic to split text into questions for MVP
    const rawLines = rawOcrText.split('\n').filter(line => line.trim().length > 5);
    const newQuestions: QuestionItem[] = rawLines.map((text, i) => ({
      id: Math.random().toString(36).substr(2, 9),
      text: text.trim(),
      type: 'question',
      marks: 5
    }));

    setQuestions(prev => [...prev, ...newQuestions]);
    setStep("edit");
  };

  const handleUpdateQuestion = (id: string, text: string) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, text } : q));
  };

  const handleDeleteQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const handleAddQuestion = () => {
    setQuestions([...questions, {
      id: Math.random().toString(36).substr(2, 9),
      text: "",
      type: 'question',
      marks: 5
    }]);
  };

  const handleGenerate = async () => {
    if (!user) return;
    
    try {
      const result = await generateMutation.mutateAsync({
        schoolName,
        examName: examTitle,
        class: className,
        subject,
        sections: [{ questions }]
      });
      
      setGeneratedPdfUrl(result.pdfUrl);
      setStep("preview");
      toast({ title: "Success!", description: "Your question paper is ready." });
    } catch (error: any) {
      toast({ 
        title: "Generation Failed", 
        description: error.message || "Something went wrong.", 
        variant: "destructive" 
      });
    }
  };

  if (!user) {
    window.location.href = "/api/login";
    return null;
  }

  return (
    <Layout>
      {/* Progress Stepper */}
      <div className="max-w-3xl mx-auto mb-12">
        <div className="flex justify-between items-center relative">
          <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-border -z-10" />
          <StepIndicator current={step} step="upload" label="Upload" number={1} />
          <StepIndicator current={step} step="edit" label="Edit" number={2} />
          <StepIndicator current={step} step="preview" label="Download" number={3} />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === "upload" && (
          <motion.div 
            key="upload"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="max-w-xl mx-auto"
          >
            <div className="bg-card border-2 border-dashed border-primary/20 rounded-3xl p-12 text-center hover:border-primary/50 transition-colors bg-gradient-to-b from-card to-secondary/20">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
                {ocrMutation.isPending ? <Loader2 className="w-10 h-10 animate-spin" /> : <UploadCloud className="w-10 h-10" />}
              </div>
              
              <h2 className="text-2xl font-bold font-display mb-2">Upload Question Photo</h2>
              <p className="text-muted-foreground mb-8">
                Take a clear photo of your handwritten or printed questions. We support English and Hindi.
              </p>

              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={ocrMutation.isPending}
                />
                <Button size="lg" className="w-full text-lg h-14" disabled={ocrMutation.isPending}>
                  {ocrMutation.isPending ? "Processing..." : "Select Image"}
                </Button>
              </div>
              
              <p className="text-xs text-muted-foreground mt-4">Supports JPG, PNG up to 10MB</p>
            </div>
            
            <div className="text-center mt-8">
              <Button variant="ghost" onClick={() => setStep("edit")}>
                Skip upload, type manually <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === "ocr-preview" && (
          <motion.div 
            key="ocr-preview"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-3xl mx-auto space-y-6"
          >
            <div className="bg-card border rounded-2xl p-6 shadow-sm">
              <h3 className="text-xl font-bold font-display mb-4">Review Extracted Text</h3>
              <p className="text-sm text-muted-foreground mb-4">
                We've scanned your image. Please fix any errors before we format it into a question paper.
              </p>
              <textarea
                value={rawOcrText}
                onChange={(e) => setRawOcrText(e.target.value)}
                className="w-full min-h-[400px] p-4 rounded-xl border-2 border-muted bg-muted/30 focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all text-lg leading-relaxed font-sans"
                placeholder="Extracted text will appear here..."
              />
            </div>
            <div className="flex justify-between items-center">
              <Button variant="ghost" onClick={() => setStep("upload")}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Retake Photo
              </Button>
              <Button size="lg" onClick={processRawOcr} className="px-8">
                Confirm & Format <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === "edit" && (
          <motion.div 
            key="edit"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="max-w-4xl mx-auto space-y-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-card p-6 rounded-2xl border shadow-sm">
              <div className="space-y-2">
                <Label>School Name</Label>
                <Input value={schoolName} onChange={(e) => setSchoolName(e.target.value)} placeholder="e.g. St. Xavier's School" />
              </div>
              <div className="space-y-2">
                <Label>Exam Title</Label>
                <Input value={examTitle} onChange={(e) => setExamTitle(e.target.value)} placeholder="e.g. Half Yearly Exam" />
              </div>
              <div className="space-y-2">
                <Label>Class</Label>
                <Input value={className} onChange={(e) => setClassName(e.target.value)} placeholder="e.g. 10th" />
              </div>
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Mathematics" />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold font-display">Questions ({questions.length})</h3>
                <Button variant="outline" size="sm" onClick={handleAddQuestion}>
                  <Plus className="w-4 h-4 mr-2" /> Add Question
                </Button>
              </div>

              <div className="space-y-4">
                {questions.length === 0 ? (
                  <div className="text-center py-12 bg-muted/30 rounded-2xl border-2 border-dashed">
                    <p className="text-muted-foreground">No questions yet. Add one manually or upload an image.</p>
                  </div>
                ) : (
                  questions.map((q, i) => (
                    <QuestionEditor
                      key={q.id}
                      index={i}
                      question={q}
                      onUpdate={handleUpdateQuestion}
                      onDelete={handleDeleteQuestion}
                    />
                  ))
                )}
              </div>
            </div>

            <div className="flex justify-between pt-8 border-t">
              <Button variant="ghost" onClick={() => setStep("upload")}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Back
              </Button>
              <Button 
                size="lg" 
                onClick={handleGenerate} 
                disabled={generateMutation.isPending || questions.length === 0 || !schoolName}
                className="bg-primary hover:bg-primary/90"
              >
                {generateMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating PDF...
                  </>
                ) : (
                  <>
                    Generate PDF <FileText className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        )}

        {step === "preview" && (
          <motion.div 
            key="preview"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl mx-auto text-center space-y-8"
          >
            <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-12 h-12" />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-3xl font-bold font-display">Paper Ready!</h2>
              <p className="text-muted-foreground">Your question paper has been successfully generated.</p>
            </div>

            <Card className="p-8 bg-card border shadow-lg max-w-sm mx-auto">
              <div className="flex items-center justify-center w-16 h-16 bg-red-100 text-red-600 rounded-xl mx-auto mb-4">
                <FileText className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg mb-1">{examTitle}</h3>
              <p className="text-sm text-muted-foreground mb-6">{subject} • {className}</p>
              
              <Button size="lg" className="w-full" onClick={() => window.open(generatedPdfUrl!, '_blank')}>
                <Download className="mr-2 h-4 w-4" /> Download PDF
              </Button>
            </Card>

            <div className="flex justify-center gap-4">
              <Link href="/">
                <Button variant="ghost">Return Home</Button>
              </Link>
              <Button variant="outline" onClick={() => {
                setStep("upload");
                setQuestions([]);
                setGeneratedPdfUrl(null);
              }}>
                Create Another
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
}

function StepIndicator({ current, step, label, number }: { current: Step, step: Step, label: string, number: number }) {
  const steps: Step[] = ["upload", "ocr-preview", "edit", "preview"];
  const currentIndex = steps.indexOf(current);
  const stepIndex = steps.indexOf(step);
  const isActive = currentIndex >= stepIndex;
  const isCurrent = current === step;

  // We hide the OCR preview step from the indicator to keep it simple for teachers
  if (step === "ocr-preview") return null;

  return (
    <div className="flex flex-col items-center gap-2 bg-background px-4 z-10">
      <div className={`
        w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300
        ${isActive ? 'bg-primary text-primary-foreground scale-110' : 'bg-muted text-muted-foreground'}
        ${isCurrent ? 'ring-4 ring-primary/20' : ''}
      `}>
        {isActive && !isCurrent && stepIndex < currentIndex ? <CheckCircle className="w-6 h-6" /> : number}
      </div>
      <span className={`text-sm font-medium ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>{label}</span>
    </div>
  );
}
