import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";
import {
    Loader2,
    Plus,
    TrendingUp,
    BookOpen,
    Target,
    Calendar,
    ArrowRight,
    Sparkles,
    Zap,
    Download,
    FileText,
    ChevronRight,
    School,
    Folder
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useDashboard, DashboardStats } from "@/hooks/use-dashboard";
import { cn } from "@/lib/utils";

const CHART_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

export default function Dashboard() {
    const { user } = useAuth();
    const [, setLocation] = useLocation();

    const {
        data: dashboardData,
        isLoading,
    } = useDashboard({
        filterType: "month",
        limit: 6,
    });

    if (!user) {
        setLocation("/auth");
        return null;
    }

    const papers = dashboardData?.papers || [];
    const stats = (dashboardData?.stats || {}) as Partial<DashboardStats>;


    return (
        <DashboardLayout>
            <div className="flex flex-col gap-10">
                {/* Welcome Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="space-y-1">
                        <h1 className="text-4xl font-black font-display tracking-tight text-slate-900 leading-none">
                            Welcome, <span className="text-primary">{user.firstName || "Teacher"}</span>
                        </h1>
                        <p className="text-slate-500 font-medium text-lg">
                            Here's what's happening with your papers today.
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link href="/create">
                            <Button size="lg" className="rounded-2xl shadow-xl shadow-primary/25 font-bold h-14 px-8 gap-3 border-b-4 border-primary-foreground/20 active:border-b-0 transition-all">
                                <Plus className="w-5 h-5 text-white" />
                                <span>Create New Paper</span>
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Zero Credit Banner */}
                {user.credits === 0 && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-6 rounded-[2rem] bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-2xl shadow-orange-500/20 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden group"
                    >
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl group-hover:bg-white/20 transition-all duration-700" />
                        <div className="flex items-center gap-5 relative z-10">
                            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                                <Zap className="w-7 h-7 fill-white animate-pulse" />
                            </div>
                            <div>
                                <h3 className="text-xl font-black font-display tracking-tight">Your Paper Balance is Empty</h3>
                                <p className="text-white/80 font-bold text-sm">You've reclaimed {stats.hoursSaved || 0} hours so far! Don't let the momentum stop.</p>
                            </div>
                        </div>
                        <Link href="/billing">
                            <Button className="bg-white text-orange-600 hover:bg-orange-50 font-black px-8 h-14 rounded-2xl shadow-xl uppercase tracking-widest text-xs relative z-10">
                                Get More Papers <ArrowRight className="ml-2 w-4 h-4" />
                            </Button>
                        </Link>
                    </motion.div>
                )}

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatsCard
                        label="Hours Saved"
                        value={`${stats.hoursSaved || 0}h`}
                        icon={<Zap className="w-6 h-6 fill-primary" />}
                        trend="Time Reclaimed"
                        color="blue"
                    />
                    <StatsCard
                        label="AI Questions Scanned"
                        value={stats.totalQuestions || 0}
                        icon={<Sparkles className="w-6 h-6" />}
                        trend="99.8% Accuracy"
                        color="emerald"
                    />
                    <StatsCard
                        label="Work-Ready Papers"
                        value={stats.totalPapers || 0}
                        icon={<BookOpen className="w-6 h-6" />}
                        trend="Professional PDFs"
                        color="orange"
                    />
                    <Link href="/billing" className="block">
                        <StatsCard
                            label="Papers Remaining"
                            value={user.credits || 0}
                            icon={<FileText className="w-6 h-6" />}
                            trend="Top up anytime"
                            color="purple"
                            clickable
                        />
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Chart */}
                    <Card className="lg:col-span-2 p-8 border-slate-200/60 bg-white rounded-[2.5rem] shadow-sm flex flex-col">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-xl font-black font-display text-slate-900">Creation Activity</h3>
                                <p className="text-sm text-slate-500 font-medium">Weekly breakdown of generated papers</p>
                            </div>
                            <Button variant="ghost" className="rounded-xl font-bold text-primary hover:bg-primary/5">
                                View Report <ArrowRight className="ml-2 w-4 h-4" />
                            </Button>
                        </div>
                        <div className="h-[350px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={stats.weeklyCreation || []}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                                    <XAxis
                                        dataKey="date"
                                        stroke="#94A3B8"
                                        fontSize={12}
                                        fontWeight={600}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        stroke="#94A3B8"
                                        fontSize={12}
                                        fontWeight={600}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: "#FFF",
                                            border: "1px solid #E2E8F0",
                                            borderRadius: "16px",
                                            boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                                        }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="count"
                                        stroke="hsl(var(--primary))"
                                        strokeWidth={4}
                                        dot={{ fill: "hsl(var(--primary))", r: 6, strokeWidth: 2, stroke: "#FFF" }}
                                        activeDot={{ r: 8, strokeWidth: 0 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    {/* Secondary Stats */}
                    <div className="flex flex-col gap-8">
                        <Card className="p-8 border-slate-200/60 bg-white rounded-[2.5rem] shadow-sm flex-1">
                            <h3 className="text-xl font-black font-display text-slate-900 mb-6">Subject Reach</h3>
                            <div className="h-[250px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={Object.entries(stats.subjectBreakdown || {}).map(([name, value]) => ({ name, value }))}
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={8}
                                            dataKey="value"
                                        >
                                            {Object.entries(stats.subjectBreakdown || {}).map((_, index) => (
                                                <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </Card>

                        {/* Folder Impact Stats */}
                        <Card className="p-8 border-slate-200/60 bg-white rounded-[2.5rem] shadow-sm flex-1">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-black font-display text-slate-900">Folder Impact</h3>
                                <Link href="/papers">
                                    <Button variant="ghost" size="sm" className="rounded-xl text-[10px] font-black text-primary uppercase">Manage</Button>
                                </Link>
                            </div>
                            <div className="space-y-4">
                                {stats.folderBreakdown && stats.folderBreakdown.length > 0 ? (
                                    stats.folderBreakdown.slice(0, 5).map((folder) => (
                                        <div key={folder.id || folder.name} className="flex items-center justify-between group">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-all duration-300">
                                                    <Folder className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900 line-clamp-1">{folder.name}</p>
                                                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.1em]">{folder.count} Papers</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-black text-slate-900">{folder.hoursSaved}h</p>
                                                <p className="text-[9px] text-primary font-black uppercase tracking-widest bg-primary/5 px-1.5 py-0.5 rounded-md">Saved</p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-8 text-center">
                                        <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-200 mb-3">
                                            <Folder className="w-6 h-6" />
                                        </div>
                                        <p className="text-xs font-bold text-slate-400">Organize papers into folders to track class-wise impact.</p>
                                    </div>
                                )}
                            </div>
                        </Card>
                    </div>
                </div>

                {/* Recent Papers */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                <Sparkles className="w-5 h-5" />
                            </div>
                            <h2 className="text-2xl font-black font-display text-slate-900">Recent Activity</h2>
                        </div>
                        <Link href="/papers">
                            <Button variant="ghost" className="font-bold text-primary hover:bg-primary/5 rounded-xl">
                                Full History <ChevronRight className="ml-1 w-4 h-4" />
                            </Button>
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {isLoading ? (
                            [1, 2, 3].map(i => (
                                <div key={i} className="h-64 rounded-[2rem] bg-slate-100 animate-pulse" />
                            ))
                        ) : papers.length === 0 ? (
                            <div className="col-span-full py-20 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2.5rem] flex flex-col items-center justify-center">
                                <p className="text-slate-500 font-bold text-lg">No papers generated yet.</p>
                                <Link href="/create" className="mt-4 text-primary font-black hover:underline underline-offset-4">Build your first exam now →</Link>
                            </div>
                        ) : (
                            papers.slice(0, 3).map((paper: any, idx: number) => (
                                <motion.div
                                    key={paper.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                >
                                    <RecentPaperCard paper={paper} />
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}

function StatsCard({ label, value, icon, trend, color, clickable }: any) {
    const colorClasses: any = {
        blue: "bg-blue-50 text-blue-600 border-blue-100",
        emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
        orange: "bg-orange-50 text-orange-600 border-orange-100",
        purple: "bg-purple-50 text-purple-600 border-purple-100"
    };

    return (
        <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.3 }}>
            <Card className={cn(
                "p-8 border-slate-200/60 bg-white rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all duration-500 group relative overflow-hidden",
                clickable && "cursor-pointer hover:border-primary/30"
            )}>
                {clickable && (
                    <div className="absolute top-4 right-4 text-slate-300 group-hover:text-primary transition-colors">
                        <Sparkles className="w-5 h-5 fill-current" />
                    </div>
                )}
                <div className="flex items-start justify-between mb-6">
                    <div className={cn("p-4 rounded-2xl group-hover:scale-110 transition-transform duration-500", colorClasses[color])}>
                        {icon}
                    </div>
                </div>
                <div>
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-1">{label}</p>
                    <div className="flex items-end gap-3">
                        <h4 className="text-4xl font-black font-display text-slate-900 leading-none">{value}</h4>
                        <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-lg mb-1 whitespace-nowrap">{trend}</span>
                    </div>
                </div>
            </Card>
        </motion.div>
    );
}

function RecentPaperCard({ paper }: { paper: any }) {
    return (
        <Card className="p-7 border-slate-200/60 bg-white rounded-[2rem] hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 border-b-4 border-b-transparent hover:border-b-primary/40 flex flex-col h-full cursor-pointer group">
            <div className="flex justify-between items-start mb-6">
                <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-all duration-500">
                    <FileText className="w-7 h-7" />
                </div>
                <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10 hover:bg-slate-50" onClick={() => window.open(paper.pdfUrl, "_blank")}>
                    <Download className="w-5 h-5 text-slate-400" />
                </Button>
            </div>

            <div className="space-y-2 flex-1">
                <div className="flex gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-primary/5 text-primary text-[10px] font-black uppercase tracking-wider">{paper.class}</span>
                </div>
                <h3 className="text-xl font-black font-display text-slate-900 group-hover:text-primary transition-colors line-clamp-2 leading-tight">{paper.title}</h3>
                <div className="flex items-center gap-2 text-slate-400">
                    <School className="w-4 h-4" />
                    <span className="text-xs font-bold text-slate-500 truncate">{paper.schoolName}</span>
                </div>
            </div>

            <div className="mt-8 pt-5 border-t border-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-400">
                    <Calendar className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">
                        {new Date(paper.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-9 rounded-lg font-black text-[10px] text-primary hover:bg-primary/5 uppercase tracking-widest"
                    onClick={() => window.open(paper.pdfUrl, "_blank")}
                >
                    View Paper
                </Button>
            </div>
        </Card>
    );
}