import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useAuth } from "@/hooks/use-auth";
import { useLocation, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
    Sparkles,
    Upload,
    CheckCircle2,
    XCircle,
    Loader2,
    Lock,
    ArrowRight,
    Zap,
    FileText,
    Download
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { api } from "@shared/routes";

export default function BatchOCR() {
    const { user } = useAuth();
    const [, setLocation] = useLocation();
    const { toast } = useToast();
    const [files, setFiles] = useState<File[]>([]);
    const [jobId, setJobId] = useState<number | null>(null);
    const [status, setStatus] = useState<any>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isLoadingJob, setIsLoadingJob] = useState(true);

    // Initial check for active job on refresh
    useEffect(() => {
        const fetchActiveJob = async () => {
            try {
                const res = await fetch('/api/ocr/batch-active');
                if (res.ok) {
                    const data = await res.json();
                    if (data) {
                        setJobId(data.id);
                        setStatus(data);
                    }
                }
            } catch (err) {
                console.error("Failed to fetch active job", err);
            } finally {
                setIsLoadingJob(false);
            }
        };
        fetchActiveJob();
    }, []);

    // Poll for status if jobId exists
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (jobId && status?.status !== 'completed' && status?.status !== 'failed') {
            interval = setInterval(async () => {
                try {
                    const res = await fetch(`/api/ocr/batch/${jobId}`);
                    if (res.ok) {
                        const data = await res.json();
                        setStatus(data);
                    }
                } catch (err) {
                    console.error("Status check failed", err);
                }
            }, 2000);
        }
        return () => clearInterval(interval);
    }, [jobId, status]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFiles(Array.from(e.target.files));
        }
    };

    const handleUpload = async () => {
        if (files.length === 0) return;

        setIsUploading(true);
        const formData = new FormData();
        files.forEach(file => formData.append('images', file));

        try {
            const res = await fetch('/api/ocr/batch', {
                method: 'POST',
                body: formData
            });

            if (res.ok) {
                const data = await res.json();
                setJobId(data.jobId);
                toast({
                    title: "Batch Started",
                    description: `Processing ${files.length} class materials...`,
                });
            } else {
                const err = await res.json();
                toast({
                    title: "Upload Failed",
                    description: err.message,
                    variant: "destructive"
                });
            }
        } catch (err) {
            toast({
                title: "Error",
                description: "Failed to connect to server",
                variant: "destructive"
            });
        } finally {
            setIsUploading(false);
        }
    };

    if (!user) return null;

    // Restrictions removed for testing
    // if (!user.isPremium) { ... }


    return (
        <DashboardLayout>
            <div className="max-w-5xl mx-auto py-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div className="space-y-1">
                        <span className="text-primary text-[10px] font-bold uppercase tracking-widest">Neural Processing</span>
                        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight leading-none">Batch Material OCR</h1>
                        <p className="text-slate-500 font-normal">Process multiple class papers simultaneously with high-accuracy AI extraction.</p>
                    </div>
                </div>

                {!jobId ? (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-8"
                    >
                        <div className="relative group">
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handleFileChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                            />
                            <div className="p-16 md:p-24 border-2 border-dashed border-slate-200 rounded-xl bg-white hover:border-primary/40 hover:bg-slate-50/50 transition-all duration-500 flex flex-col items-center text-center shadow-sm relative overflow-hidden">
                                <div className="absolute inset-0 bg-grid opacity-[0.02] pointer-events-none" />
                                <div className="w-20 h-20 rounded-2xl bg-primary/5 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform duration-500 border border-primary/10 relative z-10">
                                    <Upload className="w-10 h-10" />
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900 mb-2 tracking-tight relative z-10">Upload Class Materials</h3>
                                <p className="text-slate-500 font-normal max-w-sm mx-auto mb-10 relative z-10 text-sm">Support for handwritten notes, printed papers, or textbook pages (Up to 20 files per batch).</p>
                                <Button variant="outline" className="rounded-lg font-bold px-10 h-11 border-slate-200 shadow-sm relative z-10">Select Images</Button>
                                <button 
                                    type="button"
                                    onClick={() => {
                                        const mockFile = new File([""], "sample_paper_1.jpg", { type: "image/jpeg" });
                                        const mockFile2 = new File([""], "sample_paper_2.jpg", { type: "image/jpeg" });
                                        setFiles([mockFile, mockFile2]);
                                    }}
                                    className="mt-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest hover:text-primary transition-colors relative z-20"
                                >
                                    Don't have files? <span className="underline">Try Sample Materials</span>
                                </button>
                            </div>
                        </div>

                        {files.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="space-y-6"
                            >
                                <div className="flex items-center justify-between px-2">
                                    <h4 className="font-bold text-slate-900 flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-primary" />
                                        {files.length} Files Selected
                                    </h4>
                                    <Button variant="ghost" size="sm" className="text-red-500 font-semibold hover:bg-red-50" onClick={() => setFiles([])}>Clear Selection</Button>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                    {files.map((file, i) => (
                                        <Card key={i} className="p-3 border-slate-200 bg-white rounded-xl flex items-center gap-3 shadow-sm hover:shadow-md transition-shadow">
                                            <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 shrink-0 border border-slate-100">
                                                <FileText className="w-4 h-4" />
                                            </div>
                                            <span className="text-[11px] font-semibold text-slate-600 truncate">{file.name}</span>
                                        </Card>
                                    ))}
                                </div>
                                <div className="flex justify-center pt-10">
                                    <Button
                                        onClick={handleUpload}
                                        disabled={isUploading}
                                        size="lg"
                                        className="h-14 px-16 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-xl shadow-slate-200"
                                    >
                                        {isUploading ? (
                                            <div className="flex items-center gap-3">
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                <span>Initializing...</span>
                                            </div>
                                        ) : "Analyze All Materials"}
                                    </Button>
                                </div>
                            </motion.div>
                        )}
                    </motion.div>
                ) : (
                    <div className="space-y-10">
                        {/* Progress Header */}
                        <Card className="p-10 border-slate-200 bg-white rounded-xl shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-80 h-80 bg-primary/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />

                            <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
                                <div className="flex items-center gap-6">
                                    <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/10">
                                        {status?.status === 'completed' ? (
                                            <CheckCircle2 className="w-8 h-8 text-primary" />
                                        ) : (
                                            <Loader2 className="w-8 h-8 text-primary animate-spin" />
                                        )}
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                                            {status?.status === 'completed' ? 'Processing Complete' : 'Analyzing Documents...'}
                                        </h3>
                                        <p className="text-slate-500 font-normal">
                                            {status?.processedFiles} of {status?.totalFiles} materials processed successfully.
                                        </p>
                                    </div>
                                </div>
                                <div className="w-full md:w-72 space-y-3">
                                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                        <span>Overall Completion</span>
                                        <span className="text-slate-900">{Math.round((status?.processedFiles / status?.totalFiles) * 100 || 0)}%</span>
                                    </div>
                                    <Progress value={(status?.processedFiles / status?.totalFiles) * 100} className="h-2 rounded-full" />
                                </div>
                            </div>

                            {status?.status === 'completed' && status?.summary && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mt-10 pt-10 border-t border-slate-100"
                                >
                                    <div className="p-8 rounded-xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-8">
                                        <div className="flex items-center gap-5">
                                            <div className="w-14 h-14 rounded-xl bg-white flex items-center justify-center shadow-sm border border-slate-100">
                                                <Sparkles className="w-7 h-7 text-primary" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold uppercase tracking-widest text-primary mb-1">Efficiency Unlocked</p>
                                                <p className="text-xl font-bold text-slate-900 tracking-tight">{status.summary.message}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 w-full md:w-auto">
                                            <Button variant="outline" onClick={() => setLocation("/dashboard")} className="font-bold h-11 rounded-lg px-6 border-slate-200">
                                                Back to Dashboard
                                            </Button>
                                            <Button
                                                onClick={() => setLocation(`/create?jobId=${jobId}`)}
                                                className="bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold h-11 px-8 shadow-lg shadow-slate-200 flex-1 md:flex-none"
                                            >
                                                Configure Exam Layout <ArrowRight className="ml-2 w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </Card>

                        {/* Per-file Progress */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {status?.files?.map((file: any) => (
                                <motion.div key={file.id} layout>
                                    <Card className="p-6 border-slate-200 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300">
                                        <div className="flex items-start justify-between mb-5">
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <div className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100 shrink-0">
                                                    <FileText className="w-5 h-5" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-bold text-slate-900 truncate">{file.fileName}</p>
                                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                                                        {file.status}
                                                    </p>
                                                </div>
                                            </div>
                                            {file.status === 'completed' ? (
                                                <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center">
                                                    <CheckCircle2 className="w-4 h-4" />
                                                </div>
                                            ) : file.status === 'failed' ? (
                                                <div className="w-6 h-6 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
                                                    <XCircle className="w-4 h-4" />
                                                </div>
                                            ) : (
                                                <Loader2 className="w-4 h-4 text-primary animate-spin" />
                                            )}
                                        </div>
                                        <Progress
                                            value={file.status === 'completed' ? 100 : file.status === 'processing' ? 60 : 0}
                                            className={cn("h-1.5 rounded-full mb-5", file.status === 'failed' && "bg-red-100")}
                                        />
                                        <div className="flex justify-between items-center">
                                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                                {file.status === 'completed' ? 'Neural Match OK' : file.status === 'failed' ? 'Extraction Error' : 'Analyzing...'}
                                            </span>
                                            {file.status === 'completed' && (
                                                <Button variant="ghost" size="sm" className="h-8 text-[10px] font-bold uppercase tracking-widest text-primary hover:bg-primary/5 px-2">
                                                    View Extraction
                                                </Button>
                                            )}
                                        </div>
                                    </Card>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

function cn(...classes: any[]) {
    return classes.filter(Boolean).join(' ');
}
