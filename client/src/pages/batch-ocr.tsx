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
            <div className="max-w-5xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div>
                        <h1 className="text-3xl font-black font-display text-slate-900 tracking-tight">Batch Material Processing</h1>
                        <p className="text-slate-500 font-medium">Process multiple class papers simultaneously with Neural OCR.</p>
                    </div>
                </div>

                {!jobId ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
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
                            <div className="p-16 border-4 border-dashed border-slate-200 rounded-[3rem] bg-white group-hover:border-primary/40 group-hover:bg-primary/[0.02] transition-all duration-500 flex flex-col items-center text-center">
                                <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform duration-500">
                                    <Upload className="w-10 h-10" />
                                </div>
                                <h3 className="text-xl font-black text-slate-800 mb-2">Drag & Drop Class Materials</h3>
                                <p className="text-slate-500 font-medium max-w-xs mx-auto mb-6">Support for images of handwritten notes or typed papers (Max 20 files).</p>
                                <Button variant="secondary" className="rounded-xl font-bold px-8">Select Files</Button>
                            </div>
                        </div>

                        {files.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="space-y-4"
                            >
                                <div className="flex items-center justify-between px-4">
                                    <h4 className="font-bold text-slate-700">{files.length} Files Selected</h4>
                                    <Button variant="ghost" size="sm" className="text-red-500 font-bold" onClick={() => setFiles([])}>Clear All</Button>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                    {files.map((file, i) => (
                                        <Card key={i} className="p-4 border-slate-200 bg-white rounded-2xl flex items-center gap-3 shadow-sm">
                                            <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                                                <FileText className="w-4 h-4" />
                                            </div>
                                            <span className="text-[10px] font-bold text-slate-600 truncate">{file.name}</span>
                                        </Card>
                                    ))}
                                </div>
                                <div className="flex justify-center pt-8">
                                    <Button
                                        onClick={handleUpload}
                                        disabled={isUploading}
                                        className="h-16 px-16 rounded-[1.5rem] bg-slate-900 hover:bg-black text-white font-black uppercase tracking-[0.2em] text-xs shadow-2xl shadow-slate-900/20"
                                    >
                                        {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Start Batch Processing"}
                                    </Button>
                                </div>
                            </motion.div>
                        )}
                    </motion.div>
                ) : (
                    <div className="space-y-10">
                        {/* Progress Header */}
                        <Card className="p-10 border-slate-200 bg-white rounded-[2.5rem] shadow-xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-20 -mt-20 opacity-50" />

                            <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
                                <div className="flex items-center gap-6">
                                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                                        {status?.status === 'completed' ? (
                                            <CheckCircle2 className="w-8 h-8 text-primary" />
                                        ) : (
                                            <Loader2 className="w-8 h-8 text-primary animate-spin" />
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black text-slate-900">
                                            {status?.status === 'completed' ? 'Processing Complete' : 'AI Processing in Progress...'}
                                        </h3>
                                        <p className="text-slate-500 font-medium">
                                            {status?.processedFiles} / {status?.totalFiles} materials analyzed successfully.
                                        </p>
                                    </div>
                                </div>
                                <div className="w-full md:w-64 space-y-2">
                                    <div className="flex justify-between text-xs font-black uppercase tracking-widest text-slate-400">
                                        <span>Overall Progress</span>
                                        <span>{Math.round((status?.processedFiles / status?.totalFiles) * 100 || 0)}%</span>
                                    </div>
                                    <Progress value={(status?.processedFiles / status?.totalFiles) * 100} className="h-3 rounded-full" />
                                </div>
                            </div>

                            {status?.status === 'completed' && status?.summary && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="mt-10 pt-10 border-t border-slate-100"
                                >
                                    <div className="p-6 rounded-3xl bg-emerald-50 border border-emerald-100 flex items-center justify-between gap-6">
                                        <div className="flex items-center gap-4 text-emerald-700">
                                            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-sm">
                                                <Zap className="w-6 h-6 fill-primary" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-1">Efficiency Summary</p>
                                                <p className="text-lg font-black leading-none">{status.summary.message}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-4">
                                            <Button variant="ghost" onClick={() => setLocation("/dashboard")} className="font-bold h-12 rounded-xl">
                                                Dashboard
                                            </Button>
                                            <Button
                                                onClick={() => setLocation(`/create?jobId=${jobId}`)}
                                                className="bg-primary hover:bg-primary/90 text-white rounded-xl font-black h-12 px-8 shadow-xl shadow-primary/30"
                                            >
                                                Build Exam from Results <Sparkles className="ml-2 w-4 h-4 fill-white" />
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
                                    <Card className="p-6 border-slate-200 bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                                                    <FileText className="w-5 h-5" />
                                                </div>
                                                <div className="max-w-[140px]">
                                                    <p className="text-xs font-black text-slate-900 truncate">{file.fileName}</p>
                                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                                                        {file.status}
                                                    </p>
                                                </div>
                                            </div>
                                            {file.status === 'completed' ? (
                                                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                            ) : file.status === 'failed' ? (
                                                <XCircle className="w-5 h-5 text-red-500" />
                                            ) : (
                                                <Loader2 className="w-4 h-4 text-primary animate-spin" />
                                            )}
                                        </div>
                                        <Progress
                                            value={file.status === 'completed' ? 100 : file.status === 'processing' ? 60 : 0}
                                            className={cn("h-1.5 rounded-full mb-4", file.status === 'failed' && "bg-red-100")}
                                        />
                                        <div className="flex justify-between items-center">
                                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                                                {file.status === 'completed' ? 'Extraction OK' : file.status === 'failed' ? 'Error' : 'Scanning...'}
                                            </span>
                                            {file.status === 'completed' && (
                                                <Button variant="ghost" size="sm" className="h-8 text-[10px] font-black uppercase tracking-widest text-primary hover:bg-primary/5">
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
