import { Layout } from "@/components/layout";
import { motion } from "framer-motion";
import {
    Zap,
    Sparkles,
    Upload,
    FileText,
    Download,
    Layers,
    CheckCircle2,
    ChevronRight,
    Search,
    Wand2,
    Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const STEPS = [
    {
        number: "01",
        title: "Subject Organization",
        description: "Everything starts with folders. Create a class or subject folder to organize your prep work and automatically track the hours you save.",
        icon: Layers,
        color: "bg-blue-500",
        shadow: "shadow-blue-200"
    },
    {
        number: "02",
        title: "Scanning & Extraction",
        description: "Upload a batch of textbook pages or handwritten notes. Our Sarvam AI engine extracts text and diagrams with neural precision.",
        icon: Search,
        color: "bg-primary",
        shadow: "shadow-primary/30"
    },
    {
        number: "03",
        title: "AI Refinement",
        description: "Transform your raw questions. Use the AI Refiner to adjust difficulty levels, change tones, or clarify complex mathematical language.",
        icon: Wand2,
        color: "bg-amber-500",
        shadow: "shadow-amber-200"
    },
    {
        number: "04",
        title: "Template Application",
        description: "Pick from board-aligned templates (CBSE/ICSE/JEE). Our engine applies headers, instruction blocks, and logo placements automatically.",
        icon: FileText,
        color: "bg-purple-500",
        shadow: "shadow-purple-200"
    },
    {
        number: "05",
        title: "Instant PDF Export",
        description: "Generate and download a pixel-perfect PDF. Premium users can also batch-export an entire folder into a single ZIP archive.",
        icon: Download,
        color: "bg-emerald-500",
        shadow: "shadow-emerald-200"
    }
];

export default function HowItWorksPage() {
    return (
        <Layout fullBleed>
            {/* Header */}
            <section className="pt-32 pb-24 text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-primary/5 to-transparent -z-10" />

                <div className="max-w-4xl mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <span className="px-4 py-2 rounded-full bg-primary text-white text-[10px] font-black uppercase tracking-[0.3em] shadow-xl shadow-primary/20 transition-all hover:scale-105 duration-500 inline-block mb-10">
                            The Evolution of Prep
                        </span>
                        <h1 className="text-5xl md:text-7xl font-black font-display text-slate-900 tracking-tighter mb-10 leading-[1.1]">
                            From raw notes to <br />
                            <span className="text-primary italic italic-font underline decoration-primary/20 underline-offset-[12px]">Professional Exams.</span>
                        </h1>
                        <p className="text-slate-500 text-lg md:text-xl font-medium leading-relaxed max-w-2xl mx-auto italic-font italic">
                            Experience the seamless synthesis of teacher intelligence
                            and industrial-grade AI technology.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Stepper Logic */}
            <section className="py-24 relative">
                {/* Connector Line */}
                <div className="hidden lg:block absolute left-1/2 top-[10%] bottom-[10%] w-0.5 bg-slate-100 -translate-x-1/2 -z-10" />

                <div className="max-w-7xl mx-auto px-6 space-y-32">
                    {STEPS.map((step, idx) => (
                        <div key={step.number} className={`flex flex-col lg:flex-row items-center gap-12 lg:gap-24 ${idx % 2 !== 0 ? 'lg:flex-row-reverse' : ''}`}>
                            {/* Visual Side */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.8 }}
                                className="w-full max-w-[480px] aspect-square rounded-[4rem] bg-white border border-slate-100 shadow-2xl relative overflow-hidden group"
                            >
                                <div className={`absolute inset-0 opacity-5 ${step.color}`} />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className={`w-32 h-32 rounded-[2.5rem] ${step.color} ${step.shadow} shadow-2xl flex items-center justify-center text-white rotate-6 transition-transform group-hover:rotate-12 duration-500`}>
                                        <step.icon className="w-14 h-14" />
                                    </div>
                                </div>
                                <div className="absolute bottom-10 left-10">
                                    <span className="text-[120px] font-black font-display text-slate-900 opacity-[0.03] leading-none">{step.number}</span>
                                </div>
                            </motion.div>

                            {/* Text Side */}
                            <motion.div
                                initial={{ opacity: 0, x: idx % 2 === 0 ? 50 : -50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                className="flex-1 space-y-6"
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 rounded-2xl ${step.color} text-white flex items-center justify-center font-black font-display text-lg`}>
                                        {step.number}
                                    </div>
                                    <h2 className="text-3xl md:text-4xl font-black font-display tracking-tight text-slate-900">
                                        {step.title}
                                    </h2>
                                </div>
                                <p className="text-slate-500 text-lg md:text-xl font-medium leading-relaxed italic-font italic">
                                    {step.description}
                                </p>
                                <div className="pt-6">
                                    <Button variant="outline" className="h-12 rounded-xl border-2 font-black text-xs uppercase tracking-widest gap-2">
                                        Learn Detail <ChevronRight className="w-4 h-4" />
                                    </Button>
                                </div>
                            </motion.div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Impact Section */}
            <section className="py-24 bg-slate-900 text-white overflow-hidden relative">
                <div className="absolute -top-64 -right-64 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px]" />

                <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
                    <h2 className="text-4xl md:text-5xl font-black font-display mb-10 tracking-tight">
                        Built for Impact. <br />
                        <span className="text-primary italic italic-font underline decoration-primary/20 underline-offset-8">Not just for clicks.</span>
                    </h2>

                    <div className="grid md:grid-cols-3 gap-12 max-w-5xl mx-auto">
                        {[
                            { title: "Time Reclaimed", value: "340 hrs", label: "/ teacher / year" },
                            { title: "Board Compliance", value: "100%", label: "CBSE & ICSE Standards" },
                            { title: "Teacher Rating", value: "4.9/5", label: "Across 1,200+ Educators" }
                        ].map((metric) => (
                            <div key={metric.title} className="p-10 rounded-[3rem] bg-white/5 border border-white/10 backdrop-blur-xl">
                                <h4 className="text-xs font-black uppercase tracking-widest text-primary/60 mb-4">{metric.title}</h4>
                                <p className="text-5xl font-black font-display text-white mb-2">{metric.value}</p>
                                <p className="text-white/40 font-bold italic-font text-sm">{metric.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="py-32 text-center bg-white">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="w-20 h-20 rounded-[2.5rem] bg-primary/10 flex items-center justify-center text-primary mx-auto mb-10">
                        <Zap className="w-10 h-10 fill-primary animate-pulse" />
                    </div>
                    <h2 className="text-4xl md:text-5xl font-black font-display text-slate-900 mb-8 tracking-tight italic-font italic">
                        Experience the speed of <br />
                        Neural Preparation.
                    </h2>
                    <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                        <Link href="/auth">
                            <Button size="lg" className="h-16 px-12 rounded-2xl font-black text-lg shadow-2xl shadow-primary/30">
                                Build Your First Paper
                            </Button>
                        </Link>
                        <Link href="/pricing">
                            <Button variant="ghost" className="h-16 px-12 rounded-2xl font-black text-lg hover:bg-slate-50">
                                Enterprise Solutions
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>
        </Layout>
    );
}
