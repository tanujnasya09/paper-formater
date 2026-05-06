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
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900 leading-tight">
                            Welcome back, <span className="text-primary">{user.firstName || "Teacher"}</span>
                        </h1>
                        <p className="text-slate-500 font-normal text-sm">
                            Here's what's happening with your papers today.
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link href="/create">
                            <Button size="lg" className="rounded-lg shadow-sm font-semibold h-11 px-6 gap-2 transition-all">
                                <Plus className="w-4 h-4 text-white" />
                                <span>Create New Paper</span>
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Zero Credit Banner */}
                {user.credits === 0 && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-6 rounded-xl bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden group"
                    >
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl group-hover:bg-white/20 transition-all duration-700" />
                        <div className="flex items-center gap-4 relative z-10">
                            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                <Zap className="w-6 h-6 fill-white animate-pulse" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold tracking-tight">Your Paper Balance is Empty</h3>
                                <p className="text-white/90 font-medium text-sm">You've reclaimed {stats.hoursSaved || 0} hours so far! Don't let the momentum stop.</p>
                            </div>
                        </div>
                        <Link href="/billing">
                            <Button className="bg-white text-orange-600 hover:bg-orange-50 font-semibold px-6 h-10 rounded-lg shadow-sm text-sm relative z-10">
                                Get More Papers <ArrowRight className="ml-2 w-4 h-4" />
                            </Button>
                        </Link>
                    </motion.div>
                )}

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatsCard
                        label="Hours Saved"
                        value={`${(stats.hoursSaved || 0)}h`}
                        icon={<Zap className="w-5 h-5" />}
                        trend="Time Reclaimed"
                        color="blue"
                    />
                    <StatsCard
                        label="AI Questions Scanned"
                        value={stats.totalQuestions || 0}
                        icon={<Sparkles className="w-5 h-5" />}
                        trend="Neural Engine"
                        color="emerald"
                    />
                    <StatsCard
                        label="Generated Papers"
                        value={stats.totalPapers || 0}
                        icon={<BookOpen className="w-5 h-5" />}
                        trend="Production Ready"
                        color="orange"
                    />
                    <Link href="/billing" className="block">
                        <StatsCard
                            label="Papers Remaining"
                            value={user.credits || 0}
                            icon={<FileText className="w-5 h-5" />}
                            trend="Refill Account"
                            color="purple"
                            clickable
                        />
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Chart */}
                    <Card className="lg:col-span-2 p-6 border-slate-200 bg-white rounded-xl shadow-sm flex flex-col">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 tracking-tight">Creation Activity</h3>
                                <p className="text-sm text-slate-500 font-medium">Weekly breakdown of generated papers</p>
                            </div>
                            <Button variant="ghost" className="rounded-lg font-medium text-slate-600 hover:bg-slate-50 text-sm h-9 px-4">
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
                    <div className="flex flex-col gap-6">
                        <Card className="p-6 border-slate-200 bg-white rounded-xl shadow-sm flex-1">
                            <h3 className="text-lg font-bold text-slate-900 tracking-tight mb-4">Subject Reach</h3>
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
                        <Card className="p-6 border-slate-200 bg-white rounded-xl shadow-sm flex-1">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-bold text-slate-900 tracking-tight">Folder Impact</h3>
                                <Link href="/papers">
                                    <Button variant="ghost" size="sm" className="rounded-md text-xs font-semibold text-slate-600 hover:bg-slate-50">Manage</Button>
                                </Link>
                            </div>
                            <div className="space-y-4">
                                {stats.folderBreakdown && stats.folderBreakdown.length > 0 ? (
                                    stats.folderBreakdown.slice(0, 5).map((folder) => (
                                        <div key={folder.id || folder.name} className="flex items-center justify-between group">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-slate-100 transition-all">
                                                    <Folder className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-800 line-clamp-1">{folder.name}</p>
                                                    <p className="text-xs text-slate-500 font-medium">{folder.count} Papers</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-bold text-slate-800">{folder.hoursSaved}h</p>
                                                <p className="text-[10px] text-slate-500 font-medium bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded">Saved</p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-8 text-center">
                                        <div className="w-10 h-10 rounded-lg border border-slate-100 bg-slate-50 flex items-center justify-center text-slate-300 mb-2">
                                            <Folder className="w-5 h-5" />
                                        </div>
                                        <p className="text-xs font-medium text-slate-500">Organize papers into folders to track class-wise impact.</p>
                                    </div>
                                )}
                            </div>
                        </Card>
                    </div>
                </div>

                {/* Recent Papers */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg border border-slate-200 bg-white shadow-sm flex items-center justify-center text-slate-500">
                                <Sparkles className="w-4 h-4" />
                            </div>
                            <h2 className="text-xl font-bold tracking-tight text-slate-900">Recent Activity</h2>
                        </div>
                        <Link href="/papers">
                            <Button variant="ghost" className="font-semibold text-slate-500 hover:bg-slate-50 rounded-lg h-9 px-4 text-xs uppercase tracking-wider">
                                View All <ChevronRight className="ml-1 w-3.5 h-3.5" />
                            </Button>
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {isLoading ? (
                            [1, 2, 3].map(i => (
                                <div key={i} className="h-52 rounded-xl bg-slate-50 animate-pulse border border-slate-100" />
                            ))
                        ) : papers.length === 0 ? (
                            <div className="col-span-full py-16 bg-slate-50/50 border border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center">
                                <p className="text-slate-500 font-medium text-sm">No papers generated yet.</p>
                                <Link href="/create" className="mt-2 text-primary font-bold text-sm hover:underline underline-offset-4">Build your first exam now →</Link>
                            </div>
                        ) : (
                            papers.slice(0, 3).map((paper: any, idx: number) => (
                                <motion.div
                                    key={paper.id}
                                    initial={{ opacity: 0, y: 10 }}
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
        <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.2 }}>
            <Card className={cn(
                "p-6 border-slate-200 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 group relative overflow-hidden",
                clickable && "cursor-pointer hover:border-slate-300"
            )}>
                {clickable && (
                    <div className="absolute top-4 right-4 text-slate-300 group-hover:text-slate-400 transition-colors">
                        <Sparkles className="w-4 h-4 fill-current" />
                    </div>
                )}
                <div className="flex items-start justify-between mb-4">
                    <div className={cn("p-3 rounded-lg border border-slate-100", colorClasses[color])}>
                        {icon}
                    </div>
                </div>
                <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{label}</p>
                    <div className="flex items-end gap-3">
                        <h4 className="text-3xl font-bold tracking-tight text-slate-900 leading-none">{value}</h4>
                        <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded mb-1 whitespace-nowrap">{trend}</span>
                    </div>
                </div>
            </Card>
        </motion.div>
    );
}

function RecentPaperCard({ paper }: { paper: any }) {
    return (
        <Card className="p-6 border-slate-200 bg-white rounded-xl hover:shadow-md transition-all duration-300 border-b-2 border-b-transparent hover:border-b-slate-300 flex flex-col h-full cursor-pointer group">
            <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-slate-100 transition-all duration-300">
                    <FileText className="w-6 h-6" />
                </div>
                <Button variant="ghost" size="icon" className="rounded-lg h-8 w-8 hover:bg-slate-50" onClick={() => window.open(paper.pdfUrl, "_blank")}>
                    <Download className="w-4 h-4 text-slate-500" />
                </Button>
            </div>

            <div className="space-y-2 flex-1">
                <div className="flex gap-2">
                    <span className="px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-slate-600 text-[10px] font-semibold uppercase tracking-wider">{paper.class}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-slate-700 transition-colors line-clamp-2 leading-tight">{paper.title}</h3>
                <div className="flex items-center gap-1.5 text-slate-500">
                    <School className="w-3.5 h-3.5" />
                    <span className="text-xs font-medium truncate">{paper.schoolName}</span>
                </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-slate-500">
                    <Calendar className="w-3.5 h-3.5" />
                    <span className="text-xs font-medium uppercase tracking-wider">
                        {new Date(paper.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 rounded-md font-semibold text-xs text-slate-600 hover:bg-slate-50"
                    onClick={() => window.open(paper.pdfUrl, "_blank")}
                >
                    View Paper
                </Button>
            </div>
        </Card>
    );
}