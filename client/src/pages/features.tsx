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
            <section className="relative pt-32 pb-20 overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary/5 rounded-full blur-3xl -z-10" />

                <div className="max-w-7xl mx-auto px-6 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <span className="px-4 py-2 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-[0.3em] mb-8 inline-block">
                            Complete Capability Suite
                        </span>
                        <h1 className="text-5xl md:text-7xl font-black font-display text-slate-900 tracking-tighter mb-8 leading-[1.1]">
                            Engineered for <br />
                            <span className="text-primary italic italic-font">Modern Educators.</span>
                        </h1>
                        <p className="text-slate-500 text-lg md:text-xl max-w-2xl mx-auto font-medium leading-relaxed mb-12">
                            A powerful ecosystem of AI tools designed to reclaim 80% of your prep time,
                            allowing you to focus on what matters: <span className="text-slate-900 font-bold">Teaching.</span>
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
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1 }}
                                className="group p-10 bg-white border border-slate-100 rounded-[3rem] shadow-sm hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-2 transition-all duration-500"
                            >
                                <div className={`w-16 h-16 rounded-2xl mb-8 flex items-center justify-center transition-transform group-hover:scale-110 group-hover:rotate-6 duration-500
                                    ${feature.color === 'blue' ? 'bg-blue-50 text-blue-600' : ''}
                                    ${feature.color === 'amber' ? 'bg-amber-50 text-amber-600' : ''}
                                    ${feature.color === 'purple' ? 'bg-purple-50 text-purple-600' : ''}
                                    ${feature.color === 'emerald' ? 'bg-emerald-50 text-emerald-600' : ''}
                                    ${feature.color === 'indigo' ? 'bg-indigo-50 text-indigo-600' : ''}
                                    ${feature.color === 'rose' ? 'bg-rose-50 text-rose-600' : ''}
                                `}>
                                    <feature.icon className="w-8 h-8" />
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-primary/60 mb-2 block">{feature.badge}</span>
                                <h3 className="text-2xl font-black font-display text-slate-900 mb-4 tracking-tight">{feature.title}</h3>
                                <p className="text-slate-500 font-medium leading-relaxed italic-font italic">
                                    {feature.description}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Comparison Section */}
            <section className="py-24 relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="bg-slate-900 rounded-[4rem] p-12 md:p-20 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] -mr-64 -mt-64" />

                        <div className="grid lg:grid-cols-2 gap-16 items-center relative z-10">
                            <div>
                                <h2 className="text-4xl md:text-5xl font-black font-display text-white mb-8 tracking-tight">
                                    Why teachers <br />
                                    <span className="text-primary">choose QuestionAI.</span>
                                </h2>
                                <div className="space-y-6">
                                    {[
                                        { title: "Time Saved", value: "2 Hours per paper" },
                                        { title: "Format Precision", value: "100% Board Aligned" },
                                        { title: "AI Accuracy", value: "99.8% Extraction" }
                                    ].map((stat) => (
                                        <div key={stat.title} className="flex items-center gap-6">
                                            <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                                                <CheckCircle2 className="w-6 h-6 text-primary" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-black uppercase tracking-widest text-primary/60">{stat.title}</p>
                                                <p className="text-xl font-bold text-white">{stat.value}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-white/5 border border-white/10 p-10 rounded-[2.5rem] backdrop-blur-xl">
                                <h4 className="text-white font-bold mb-6 flex items-center gap-2 italic italic-font">
                                    <Clock className="w-5 h-5 text-primary" />
                                    Old Way: 3.5 Hours
                                </h4>
                                <div className="space-y-4 opacity-40">
                                    <div className="h-4 w-full bg-white/10 rounded-full" />
                                    <div className="h-4 w-3/4 bg-white/10 rounded-full" />
                                </div>

                                <div className="my-10 h-px bg-white/10" />

                                <h4 className="text-white font-bold mb-6 flex items-center gap-2 italic italic-font">
                                    <Zap className="w-5 h-5 text-primary fill-primary" />
                                    QuestionAI: 12 Minutes
                                </h4>
                                <motion.div
                                    initial={{ width: 0 }}
                                    whileInView={{ width: "100%" }}
                                    transition={{ duration: 1, ease: "easeOut" }}
                                    className="h-4 bg-primary rounded-full shadow-[0_0_20px_rgba(var(--primary-rgb),0.5)]"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-24 text-center">
                <div className="max-w-4x mx-auto px-6">
                    <h3 className="text-3xl font-black font-display mb-8">Ready to transform your workflow?</h3>
                    <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                        <Link href="/auth">
                            <Button size="lg" className="rounded-2xl h-16 px-12 text-lg font-black shadow-2xl shadow-primary/30">
                                Start Free Trial
                            </Button>
                        </Link>
                        <Link href="/pricing">
                            <Button variant="ghost" className="text-lg font-black hover:bg-slate-50">
                                View Enterprise Plans
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>
        </Layout>
    );
}
