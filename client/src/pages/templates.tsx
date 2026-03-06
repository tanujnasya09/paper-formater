import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
    Layout as LayoutIcon,
    Search,
    Plus,
    CheckCircle,
    Star,
    Sparkles,
    Eye,
    ChevronRight,
    Target,
    Zap
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { TemplatePreviewDialog } from "@/components/template-preview-dialog";

import { TEMPLATES } from "@/lib/templates-data";

const CATEGORIES = ["All", "CBSE", "ICSE", "IGCSE", "State Board", "Internal Exam"];

export default function TemplatesPage() {
    const { user } = useAuth();
    const [location, setLocation] = useLocation();
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [previewTemplate, setPreviewTemplate] = useState<any | null>(null);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);

    const filteredTemplates = TEMPLATES.filter(t => {
        const matchesCategory = selectedCategory === "All" || t.board === selectedCategory || (selectedCategory === "Internal Exam" && t.board === "Internal");
        const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-8">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pb-2">
                    <div className="space-y-1">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest mb-2">
                            <Sparkles className="w-3 h-3 fill-primary" />
                            Premium Bank
                        </div>
                        <h1 className="text-4xl font-black font-display tracking-tight text-slate-900 leading-none">Paper Templates</h1>
                        <p className="text-slate-500 font-medium text-lg leading-relaxed max-w-xl">
                            Choose from over 50+ pre-built board compliant layouts.
                            <span className="text-primary font-bold"> Quick, Accurate & Beautiful.</span>
                        </p>
                    </div>
                </div>

                {/* Search & Tabs */}
                <div className="flex flex-col lg:flex-row items-center gap-6">
                    <div className="flex-1 w-full relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search board or format..."
                            className="w-full h-14 pl-12 pr-4 rounded-3xl bg-white border border-slate-200/60 outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all text-sm font-bold shadow-sm"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center gap-2 overflow-x-auto pb-2 px-2 no-scrollbar w-full lg:w-auto">
                        {CATEGORIES.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={cn(
                                    "px-6 py-3 rounded-2xl whitespace-nowrap font-bold text-sm transition-all duration-300",
                                    selectedCategory === cat
                                        ? "bg-slate-900 text-white shadow-xl shadow-slate-900/10"
                                        : "bg-white text-slate-500 hover:bg-slate-50 border border-slate-200/60 shadow-sm"
                                )}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Templates Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                    <AnimatePresence>
                        {filteredTemplates.map((template, idx) => (
                            <motion.div
                                key={template.id}
                                layout
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: idx * 0.05 }}
                            >
                                <TemplateCard
                                    template={template}
                                    onPreview={() => {
                                        setPreviewTemplate(template);
                                        setIsPreviewOpen(true);
                                    }}
                                />
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {/* Add Custom Suggestion */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 }}
                        className="group flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-200 rounded-[2.5rem] bg-slate-50/50 hover:bg-white hover:border-primary/40 transition-all cursor-pointer h-full min-h-[400px]"
                    >
                        <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mb-6 shadow-xl border border-slate-100 group-hover:scale-110 transition-transform duration-500">
                            <Plus className="w-10 h-10 text-primary" />
                        </div>
                        <h3 className="text-xl font-black font-display text-slate-900 mb-2">Request Custom</h3>
                        <p className="text-slate-500 text-center font-medium mb-8">Need a specific board format? We build it for free in 24 hours.</p>
                        <Button variant="outline" className="h-12 rounded-2xl border-slate-200 font-bold px-8">Talk to Support</Button>
                    </motion.div>
                </div>
            </div>

            <TemplatePreviewDialog
                template={previewTemplate}
                isOpen={isPreviewOpen}
                onClose={() => setIsPreviewOpen(false)}
                onUse={() => {
                    setIsPreviewOpen(false);
                    setLocation(`/create?template=${previewTemplate.id}`);
                }}
            />
        </DashboardLayout>
    );
}

function TemplateCard({ template, onPreview }: { template: any, onPreview: () => void }) {
    return (
        <Card className="group relative rounded-[2.5rem] bg-white border-slate-200/60 overflow-hidden hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 border-b-8 border-b-transparent hover:border-b-primary/40 h-full flex flex-col">
            <div className="relative h-56 overflow-hidden">
                <img
                    src={template.image}
                    alt={template.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 brightness-95 group-hover:brightness-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />

                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                    <span className="px-3 py-1.5 rounded-xl bg-white/20 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest border border-white/20">
                        {template.board}
                    </span>
                    <span className="px-3 py-1.5 rounded-xl bg-white/20 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest border border-white/20">
                        {template.marks} Marks
                    </span>
                </div>

                {template.popular && (
                    <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 text-slate-900 text-[10px] font-black uppercase tracking-widest shadow-lg">
                        <Star className="w-3 h-3 fill-slate-900" /> Popular
                    </div>
                )}

                {template.premium && (
                    <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/30">
                        <Zap className="w-3 h-3 fill-white" /> Pro Only
                    </div>
                )}

                <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                    <Button
                        onClick={onPreview}
                        className="h-12 rounded-2xl font-black bg-white text-primary hover:bg-slate-50 gap-2 shadow-2xl"
                    >
                        <Eye className="w-4 h-4" /> Preview Template
                    </Button>
                </div>
            </div>

            <div className="p-8 flex-1 flex flex-col">
                <h3 className="text-xl font-black font-display text-slate-900 mb-2 group-hover:text-primary transition-colors">{template.title}</h3>
                <p className="text-slate-500 text-sm font-medium leading-relaxed mb-8 flex-1">{template.description}</p>

                <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                    <div className="flex items-center gap-2 opacity-60">
                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">Board Compliant</span>
                    </div>
                    <Link href={`/create?template=${template.id}`}>
                        <Button variant="ghost" className="h-10 px-0 hover:bg-transparent font-black text-xs text-primary group-hover:translate-x-2 transition-transform uppercase tracking-widest">
                            Use This <ChevronRight className="ml-1 w-4 h-4" />
                        </Button>
                    </Link>
                </div>
            </div>
        </Card>
    );
}
