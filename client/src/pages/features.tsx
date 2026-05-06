import { Layout } from "@/components/layout";
import { motion } from "framer-motion";
import {
    Zap,
    Sparkles,
    Layers,
    ShieldCheck,
    Cpu,
    Smartphone,
    Download,
    Globe,
    CheckCircle2,
    Clock,
    FolderKanban,
    Wand2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const FEATURES = [
    {
        title: "Neural OCR & Batch Scanning",
        description: "Upload entire class materials or textbooks. Our industrial-grade AI extracts text, math formulas, and diagrams with 99.8% accuracy.",
        icon: Cpu,
        color: "blue",
        badge: "Industrial Grade"
    },
    {
        title: "AI Question Refiner",
        description: "Transform questions in seconds. Adjust difficulty from Easy to HOTS (Higher Order Thinking Skills) or change tone to Academic or Conversational.",
        icon: Wand2,
        color: "amber",
        badge: "New: Pro Feature"
    },
    {
        title: "Pedagogical Intelligence",
        description: "Questions are automatically categorized by cognitive level (Bloom's Taxonomy) and mapped to board-standard marking schemes.",
        icon: Sparkles,
        color: "purple",
        badge: "Smart Sorting"
    },
    {
        title: "Subject-wise Folders",
        description: "Stop searching for old files. Organize your repository by Class, Subject, and Semester. Track your productivity impact per folder.",
        icon: FolderKanban,
        color: "emerald",
        badge: "Total Org"
    },
    {
        title: "Instant PDF Synthesis",
        description: "Apply CBSE, ICSE, or Custom School templates. Generate sharp, print-ready PDFs with dual-column layouts and Hindi support.",
        icon: Download,
        color: "indigo",
        badge: "High Fidelity"
    },
    {
        title: "Localized Multilingual AI",
        description: "Native support for Devanagari (Hindi) and English (en-IN). Perfect for state-board and bilingual curriculum teachers.",
        icon: Globe,
        color: "rose",
        badge: "Multilingual"
    }
];

export default function FeaturesPage() {
    return (
        <Layout fullBleed>
            {/* Hero Section */}
            <section className="relative pt-32 pb-24 overflow-hidden bg-white">
                {/* Cinematic Background */}
                <div className="absolute inset-0 bg-grid opacity-[0.03] -z-10" />
                <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] -z-10 animate-pulse" />
                <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-indigo-50 rounded-full blur-[100px] -z-10 opacity-60" />

                <div className="max-w-7xl mx-auto px-6 text-center relative">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <span className="px-3 py-1.5 rounded-full bg-primary/5 text-primary text-[10px] font-bold uppercase tracking-widest mb-6 inline-block border border-primary/10 backdrop-blur-sm">
                            Capability Suite
                        </span>
                        <h1 className="text-4xl md:text-6xl font-bold text-slate-900 tracking-tight mb-8 leading-[1.1]">
                            Engineered for <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-indigo-600">Modern Educators.</span>
                        </h1>
                        <p className="text-slate-600 text-lg md:text-xl max-w-2xl mx-auto font-normal leading-relaxed mb-10">
                            A powerful ecosystem of AI tools designed to reclaim your prep time,
                            allowing you to focus on what matters: <span className="text-slate-900 font-semibold underline decoration-primary/30 underline-offset-4">Teaching.</span>
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-24 bg-slate-50/50">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {FEATURES.map((feature, idx) => (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 15 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.05 }}
                                className="group p-8 bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-300"
                            >
                                <div className={`w-12 h-12 rounded-lg mb-6 flex items-center justify-center transition-all duration-300
                                    ${feature.color === 'blue' ? 'bg-blue-50 text-blue-600 border border-blue-100' : ''}
                                    ${feature.color === 'amber' ? 'bg-amber-50 text-amber-600 border border-amber-100' : ''}
                                    ${feature.color === 'purple' ? 'bg-purple-50 text-purple-600 border border-purple-100' : ''}
                                    ${feature.color === 'emerald' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : ''}
                                    ${feature.color === 'indigo' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : ''}
                                    ${feature.color === 'rose' ? 'bg-rose-50 text-rose-600 border border-rose-100' : ''}
                                `}>
                                    <feature.icon className="w-5 h-5" />
                                </div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 block">{feature.badge}</span>
                                <h3 className="text-xl font-bold text-slate-900 mb-3 tracking-tight">{feature.title}</h3>
                                <p className="text-slate-600 font-normal leading-relaxed text-sm">
                                    {feature.description}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Comparison Section */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="bg-slate-900 rounded-2xl p-8 md:p-16 relative overflow-hidden shadow-xl">
                        <div className="grid lg:grid-cols-2 gap-12 items-center relative z-10">
                            <div>
                                <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 tracking-tight">
                                    Why teachers <br />
                                    <span className="text-primary">choose QuestionAI.</span>
                                </h2>
                                <div className="space-y-4">
                                    {[
                                        { title: "Time Saved", value: "2 Hours per paper" },
                                        { title: "Format Precision", value: "100% Board Aligned" },
                                        { title: "AI Accuracy", value: "99.8% Extraction" }
                                    ].map((stat) => (
                                        <div key={stat.title} className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                                                <CheckCircle2 className="w-5 h-5 text-primary" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{stat.title}</p>
                                                <p className="text-lg font-semibold text-white">{stat.value}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-white/5 border border-white/10 p-8 rounded-xl backdrop-blur-xl">
                                <h4 className="text-white font-semibold mb-6 flex items-center gap-2 text-sm">
                                    <Clock className="w-4 h-4 text-slate-400" />
                                    Old Way: 3.5 Hours
                                </h4>
                                <div className="space-y-3 opacity-40">
                                    <div className="h-2 w-full bg-white/10 rounded-full" />
                                    <div className="h-2 w-3/4 bg-white/10 rounded-full" />
                                </div>

                                <div className="my-8 h-px bg-white/10" />

                                <h4 className="text-white font-semibold mb-6 flex items-center gap-2 text-sm">
                                    <Zap className="w-4 h-4 text-primary fill-primary" />
                                    QuestionAI: 12 Minutes
                                </h4>
                                <motion.div
                                    initial={{ width: 0 }}
                                    whileInView={{ width: "100%" }}
                                    transition={{ duration: 1, ease: "easeOut" }}
                                    className="h-2 bg-primary rounded-full shadow-sm"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20 text-center bg-slate-50 border-y border-slate-200">
                <div className="max-w-4xl mx-auto px-6">
                    <h3 className="text-2xl md:text-3xl font-bold mb-6 text-slate-900 tracking-tight">Ready to transform your workflow?</h3>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        <Link href="/auth">
                            <Button size="lg" className="rounded-lg h-12 px-8 text-sm font-semibold shadow-sm bg-slate-900 text-white hover:bg-slate-800">
                                Start Free Trial
                            </Button>
                        </Link>
                        <Link href="/pricing">
                            <Button variant="outline" className="h-12 px-8 rounded-lg text-sm font-semibold border-slate-200 hover:bg-white text-slate-700">
                                View Enterprise Plans
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>
        </Layout>
    );
}
