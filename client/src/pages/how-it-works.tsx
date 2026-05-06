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
            <section className="relative pt-32 pb-24 text-center overflow-hidden bg-white">
                {/* Cinematic Background */}
                <div className="absolute inset-0 bg-grid opacity-[0.03] -z-10" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/5 rounded-full blur-[140px] -z-10 animate-pulse" />
                <div className="absolute -bottom-24 -left-24 w-[400px] h-[400px] bg-blue-50 rounded-full blur-[100px] -z-10 opacity-60" />

                <div className="max-w-4xl mx-auto px-6 relative">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <span className="px-3 py-1.5 rounded-full bg-primary/5 text-primary text-[10px] font-bold uppercase tracking-widest mb-6 inline-block border border-primary/10 backdrop-blur-sm">
                            The Evolution of Prep
                        </span>
                        <h1 className="text-4xl md:text-6xl font-bold text-slate-900 tracking-tight mb-8 leading-[1.1]">
                            From raw notes to <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">Professional Exams.</span>
                        </h1>
                        <p className="text-slate-600 text-lg md:text-xl font-normal leading-relaxed max-w-2xl mx-auto">
                            Experience the seamless synthesis of teacher intelligence
                            and industrial-grade AI technology.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Stepper Logic */}
            <section className="py-20 relative bg-white">
                <div className="max-w-7xl mx-auto px-6 space-y-24">
                    {STEPS.map((step, idx) => (
                        <div key={step.number} className={`flex flex-col lg:flex-row items-center gap-12 lg:gap-20 ${idx % 2 !== 0 ? 'lg:flex-row-reverse' : ''}`}>
                            {/* Visual Side */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.98 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6 }}
                                className="w-full max-w-[480px] aspect-square rounded-2xl bg-slate-50 border border-slate-200 shadow-sm relative overflow-hidden group flex items-center justify-center"
                            >
                                <div className={`w-24 h-24 rounded-xl ${step.color} shadow-lg flex items-center justify-center text-white transition-transform duration-300 group-hover:scale-110`}>
                                    <step.icon className="w-10 h-10" />
                                </div>
                                <div className="absolute bottom-6 right-8">
                                    <span className="text-8xl font-bold text-slate-900 opacity-[0.03] leading-none">{step.number}</span>
                                </div>
                            </motion.div>

                            {/* Text Side */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                className="flex-1 space-y-6"
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-lg ${step.color} text-white flex items-center justify-center font-bold text-sm`}>
                                        {step.number}
                                    </div>
                                    <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
                                        {step.title}
                                    </h2>
                                </div>
                                <p className="text-slate-600 text-lg font-normal leading-relaxed">
                                    {step.description}
                                </p>
                                <div className="pt-2">
                                    <Button variant="ghost" className="h-10 rounded-lg font-semibold text-sm text-primary hover:bg-primary/5 gap-2 px-0">
                                        Learn more <ChevronRight className="w-4 h-4" />
                                    </Button>
                                </div>
                            </motion.div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Impact Section */}
            <section className="py-20 bg-slate-900 text-white relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
                    <h2 className="text-3xl md:text-4xl font-bold mb-12 tracking-tight">
                        Built for Impact. <br />
                        <span className="text-primary">Reliable and Standardized.</span>
                    </h2>

                    <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        {[
                            { title: "Time Reclaimed", value: "340 hrs", label: "/ teacher / year" },
                            { title: "Board Compliance", value: "100%", label: "CBSE & ICSE Standards" },
                            { title: "Teacher Rating", value: "4.9/5", label: "Across 1,200+ Educators" }
                        ].map((metric) => (
                            <div key={metric.title} className="p-8 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md">
                                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-4">{metric.title}</h4>
                                <p className="text-4xl font-bold text-white mb-1">{metric.value}</p>
                                <p className="text-white/40 font-medium text-xs">{metric.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="py-24 text-center bg-white border-t border-slate-200">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center text-primary mx-auto mb-8">
                        <Zap className="w-8 h-8 fill-primary" />
                    </div>
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-8 tracking-tight">
                        Experience the speed of <br />
                        Neural Preparation.
                    </h2>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link href="/auth">
                            <Button size="lg" className="h-12 px-8 rounded-lg font-semibold text-sm bg-slate-900 text-white hover:bg-slate-800 shadow-sm">
                                Build Your First Paper
                            </Button>
                        </Link>
                        <Link href="/pricing">
                            <Button variant="outline" className="h-12 px-8 rounded-lg font-semibold text-sm border-slate-200 text-slate-700 hover:bg-white">
                                Enterprise Solutions
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>
        </Layout>
    );
}
