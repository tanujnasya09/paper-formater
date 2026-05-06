import { useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Sparkles, School, ChevronRight, Star, Zap, TrendingUp, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

export default function LandingPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  return (
    <Layout fullBleed={true}>
      <div className="relative isolate w-full">

        {/* Hero Section - Full Screen */}
        <section className="relative w-full min-h-screen flex items-center justify-center bg-mesh overflow-hidden">
          {/* Cinematic Grid Backdrop */}
          <div className="absolute inset-0 bg-grid -z-10 [mask-image:radial-gradient(ellipse_at_center,black,transparent)] opacity-40" />

          {/* Floating Glows */}
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/50 rounded-full blur-[120px] -z-10 animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-accent/50 rounded-full blur-[100px] -z-10 animate-pulse" style={{ animationDelay: '2s' }} />

          {/* Dynamic Light Beam */}
          <motion.div
            animate={{
              x: ['-100%', '200%'],
              opacity: [0, 0.5, 0]
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute top-1/4 left-0 w-[500px] h-[1px] bg-gradient-to-r from-transparent via-primary/40 to-transparent -rotate-45 -z-10"
          />

          {/* Hero Content */}
          <div className="relative z-10 px-6 py-32 flex flex-col items-center text-center w-full max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center w-full"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-semibold text-primary mb-12 backdrop-blur-sm"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Next Generation AI Architecture</span>
              </motion.div>

              <h1 className="text-5xl md:text-6xl lg:text-8xl font-bold tracking-tight leading-[1.1] mb-8 text-slate-900 max-w-4xl">
                Stop Spending <br className="hidden md:block" />
                Hours on Exam <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">Drafting.</span>
              </h1>

              <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed font-normal mb-16">
                Convert scrawled notes or messy PDFs into professional, board-compliant exam papers in seconds. Reclaim your weekends.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 items-center justify-center mb-24 w-full">
                <Button
                  size="xl"
                  className="h-14 px-8 rounded-lg bg-slate-900 text-white hover:bg-slate-800 font-semibold text-sm shadow-md transition-all hover:-translate-y-0.5"
                  onClick={() => setLocation(user ? "/dashboard" : "/auth")}
                >
                  {user ? "Enter Workspace" : "Try for Free (3 Papers)"}
                  <ChevronRight className="ml-2 w-4 h-4 opacity-70" />
                </Button>
                <Button
                  variant="outline"
                  size="xl"
                  onClick={() => setLocation("/how-it-works")}
                  className="h-14 px-8 rounded-lg border border-slate-200 font-semibold text-sm hover:bg-slate-50 transition-all text-slate-700 hover:-translate-y-0.5"
                >
                  See How it Works
                </Button>
              </div>
            </motion.div>

            {/* Cinematic Product Showcase */}
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full relative group"
            >
              <div className="relative p-1 md:p-2 rounded-2xl bg-gradient-to-b from-border/20 via-border/10 to-transparent border border-white/50 shadow-xl overflow-hidden">
                <div className="relative rounded-xl overflow-hidden bg-white border border-border/10">
                  <img src="/mockup.png" alt="QuestionAI Platform" className="w-full h-auto opacity-100 group-hover:scale-[1.01] transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/[0.02] via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Status Indicator Overlay */}
                <div className="absolute bottom-6 left-6 hidden md:flex items-center gap-3 bg-white/90 backdrop-blur-md px-4 py-2 rounded-lg border border-slate-200 shadow-md">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-semibold text-slate-700">AI Model Ready | 99.8% Accuracy</span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Logo Carousel Section */}
        <section className="py-12 bg-white border-y border-slate-100 overflow-hidden relative">
          <div className="max-w-7xl mx-auto px-6">
            <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-12">Validated by Leading Education Networks</p>
            <div className="logo-carousel-scroll flex items-center justify-between gap-12 md:gap-24 opacity-40 hover:opacity-100 transition-opacity duration-700">
              <span className="font-bold text-lg md:text-xl text-slate-900 tracking-tight shrink-0 whitespace-nowrap">DELHI PUBLIC SCHOOL</span>
              <span className="font-bold text-lg md:text-xl text-slate-900 tracking-tight shrink-0 whitespace-nowrap">KENDRIYA VIDYALAYA</span>
              <span className="font-bold text-lg md:text-xl text-slate-900 tracking-tight shrink-0 whitespace-nowrap">AMITY SCHOOLS</span>
              <span className="font-bold text-lg md:text-xl text-slate-900 tracking-tight shrink-0 whitespace-nowrap">DAV INSTITUTIONS</span>
              <span className="font-bold text-lg md:text-xl text-slate-900 tracking-tight shrink-0 whitespace-nowrap">RYAN INTERNATIONAL</span>
            </div>
          </div>
        </section>


        {/* Bento Grid Features - Precision & Intelligence */}
        <section id="features" className="relative w-full py-24 px-6 bg-[#FCFCFC] scroll-mt-20">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16 space-y-4">
              <span className="text-primary text-[10px] font-bold uppercase tracking-widest">Capabilities</span>
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900">Purpose-built for Educators</h2>
              <p className="text-slate-600 text-lg max-w-2xl mx-auto font-normal">Every feature is designed to handle the complexity of modern classrooms.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-7">
                <FeatureBento
                  title="Advanced OCR Tuning"
                  desc="Proprietary engine tuned for handwritten notes, multi-line math, and complex scientific diagrams. No more manual typing."
                  className="h-full"
                  icon={Sparkles}
                />
              </div>
              <div className="md:col-span-5">
                <FeatureBento
                  title="Board Standards"
                  desc="CBSE, ICSE, and State Boards patterns pre-loaded for instant alignment. Perfect margins every time."
                  className="h-full"
                  icon={School}
                />
              </div>
              <div className="md:col-span-5">
                <FeatureBento
                  title="Time Reclaimed"
                  desc="Save 40+ minutes per paper. Focus on teaching while we handle the formatting and page logic."
                  className="h-full"
                  icon={Download}
                />
              </div>
              <div className="md:col-span-7">
                <FeatureBento
                  title="Institutional Library"
                  desc="Cloud-sync your question bank across your entire school department for seamless collaboration."
                  className="h-full"
                  icon={TrendingUp}
                />
              </div>
            </div>
            <div className="mt-16 text-center">
              <Button
                onClick={() => setLocation("/features")}
                variant="outline"
                className="h-11 px-8 rounded-lg border-slate-200 text-slate-700 hover:bg-white font-semibold text-sm shadow-sm transition-all"
              >
                View All Capabilities <ArrowRight className="ml-2 w-4 h-4 text-slate-400" />
              </Button>
            </div>
          </div>
        </section>

        {/* Process Section - High Precision Workflow */}
        <section id="how-it-works" className="relative w-full py-32 bg-[#0D0E10] text-white flex items-center overflow-hidden px-6 scroll-mt-24">
          <div className="absolute inset-0 bg-grid opacity-[0.03] invert" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/10 rounded-full blur-[140px] -z-0" />

          <div className="max-w-7xl mx-auto w-full relative z-10">
            <div className="text-center mb-24 space-y-4">
              <span className="text-primary text-[10px] font-bold uppercase tracking-widest">Workflow</span>
              <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight">Industrial Strength Pipeline</h2>
              <p className="text-slate-400 text-lg max-w-xl mx-auto font-normal leading-relaxed">A linear, verified path from raw data to final production.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-24 relative">
              <ProcessStep num="01" title="Visual Capture" desc="Neural-enhanced scanning recognizes every detail of your source documents." />
              <ProcessStep num="02" title="AI Extraction" desc="Multimodal LLMs decode structure, math, and diagrams into editable blocks." />
              <ProcessStep num="03" title="Board Alignment" desc="Automated formatting aligns every question to selected board specifications." />
            </div>
          </div>
        </section>

        {/* Testimonials - Social Proof */}
        <section className="relative w-full py-32 px-6 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-20 space-y-4">
              <span className="text-primary text-[10px] font-bold uppercase tracking-widest">Testimonials</span>
              <h2 className="text-3xl md:text-5xl font-bold text-slate-900 tracking-tight">Trusted by Educators</h2>
              <p className="text-slate-500 text-lg max-w-xl mx-auto font-normal">Join 2,000+ educators who are reclaiming their prep time.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <TestimonialCard
                name="Dr. Rajesh Sharma"
                role="Physics HOD, DPS Delhi"
                content="The precision with which it handles Euler equations and complex circuit diagrams is unparalleled. It has literally given me my weekends back."
                avatar="RS"
              />
              <TestimonialCard
                name="Mrs. Priya Patel"
                role="Senior Educator, Amity"
                content="I was skeptical about handwritten OCR, but QuestionAI managed to decode my cursive notes with near-perfect accuracy. A true game-changer."
                avatar="PP"
              />
              <TestimonialCard
                name="Mr. Amit Verma"
                role="State Board Coordinator"
                content="The ability to align with regional board standards automatically makes this the most relevant tool for Indian educators today."
                avatar="AV"
              />
            </div>
          </div>
        </section>

        {/* CTA - Institutional Access */}
        <section className="relative w-full py-32 px-6 overflow-hidden bg-slate-50 border-t border-slate-200">
          <div className="max-w-6xl mx-auto relative">
            <div className="absolute inset-0 bg-grid opacity-[0.02] -z-10" />
            <div className="bg-slate-900 rounded-2xl p-12 md:p-24 text-center text-white shadow-2xl relative overflow-hidden group">
              <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary/10 rounded-full blur-[100px]" />
              <div className="relative z-10 space-y-10">
                <h2 className="text-3xl md:text-6xl font-bold tracking-tight leading-tight max-w-3xl mx-auto">Ready to reclaim your <span className="text-primary">teaching hours?</span></h2>
                <p className="text-slate-400 text-lg font-normal max-w-xl mx-auto">Join the future of automated exam preparation today. Experience industrial-grade AI scanning in seconds.</p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button
                    size="xl"
                    className="h-12 px-10 bg-white text-slate-900 hover:bg-slate-50 text-sm font-bold rounded-lg shadow-sm"
                    onClick={() => setLocation("/auth")}
                  >
                    Build Your First Paper
                  </Button>
                  <Button
                    variant="outline"
                    size="xl"
                    className="h-12 px-10 border-white/20 bg-transparent text-white hover:bg-white/5 text-sm font-bold rounded-lg"
                  >
                    Contact Sales
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout >
  );
}

function ProcessStep({ num, title, desc }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="flex flex-col items-center text-center space-y-6"
    >
      <div className="w-16 h-16 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-xl font-bold text-primary shadow-inner backdrop-blur-sm">
        {num}
      </div>
      <div className="space-y-3">
        <h3 className="text-xl font-bold text-white tracking-tight">{title}</h3>
        <p className="text-slate-400 text-base font-normal leading-relaxed max-w-[280px]">{desc}</p>
      </div>
    </motion.div>
  );
}

function FeatureBento({ title, desc, className, icon: Icon }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={`p-10 rounded-xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between group hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 relative overflow-hidden ${className}`}
    >
      <div className="absolute -top-10 -right-10 p-6 text-slate-50 group-hover:text-primary/5 transition-all duration-700">
        <Icon className="w-40 h-40" />
      </div>

      <div className="relative z-10">
        <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center mb-8 text-slate-600 border border-slate-100 group-hover:bg-primary/10 group-hover:text-primary group-hover:border-primary/20 transition-all duration-300">
          <Icon className="w-6 h-6" />
        </div>
        <h3 className="text-2xl font-bold tracking-tight mb-4 text-slate-900">{title}</h3>
        <p className="text-slate-600 text-base leading-relaxed font-normal max-w-sm">{desc}</p>
      </div>

      <div className="mt-10 flex items-center gap-2 text-xs font-bold text-primary opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
        Explore Feature <ChevronRight className="w-4 h-4" />
      </div>
    </motion.div>
  );
}

function FaqItem({ q, a }: { q: string, a: string }) {
  return (
    <div className="p-8 rounded-xl border border-slate-200 bg-white hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 group">
      <h4 className="text-lg font-bold mb-3 text-slate-900 group-hover:text-primary transition-colors">{q}</h4>
      <p className="text-slate-500 text-sm font-normal leading-relaxed">{a}</p>
    </div>
  )
}

function TestimonialCard({ name, role, content, avatar }: { name: string, role: string, content: string, avatar: string }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="p-10 rounded-xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-500"
    >
      <div className="space-y-6">
        <div className="flex gap-1 text-amber-400">
          {[1, 2, 3, 4, 5].map((i) => <Star key={i} className="w-4 h-4 fill-current" />)}
        </div>
        <p className="text-base font-normal leading-relaxed text-slate-600 italic">"{content}"</p>
      </div>
      <div className="mt-10 flex items-center gap-4 border-t border-slate-50 pt-8">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-sm border border-slate-200">
          {avatar}
        </div>
        <div>
          <h5 className="font-bold text-base text-slate-900 leading-none mb-1">{name}</h5>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{role}</p>
        </div>
      </div>
    </motion.div>
  )
}