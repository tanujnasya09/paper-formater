import { useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Sparkles, School, ChevronRight, Zap, TrendingUp, ArrowRight } from "lucide-react";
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
                className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1 text-[10px] font-black uppercase tracking-[0.25em] text-primary mb-12 backdrop-blur-md"
              >
                <Sparkles className="h-3.5 w-3.5 fill-primary/20" />
                <span>Next Generation AI Architecture</span>
              </motion.div>

              <h1 className="text-6xl md:text-7xl lg:text-8xl font-display font-black tracking-[-0.03em] leading-[1.05] mb-8 text-gradient max-w-4xl">
                Stop Spending <br className="hidden md:block" />
                Hours on Exam <span className="text-primary italic">Drafting.</span>
              </h1>

              <p className="text-lg md:text-xl lg:text-2xl text-[#464646]/70 max-w-2xl mx-auto leading-relaxed font-medium mb-16">
                Convert scrawled notes or messy PDFs into professional, board-compliant exam papers in seconds. Reclaim your weekends.
              </p>

              <div className="flex flex-col sm:flex-row gap-6 items-center justify-center mb-24 w-full">
                <Button
                  size="xl"
                  className="h-16 px-12 rounded-[1.25rem] bg-[#464646] text-white hover:bg-black font-black text-xs uppercase tracking-[0.2em] shadow-2xl transition-all hover:scale-[1.02] active:scale-[0.98]"
                  onClick={() => setLocation(user ? "/dashboard" : "/auth")}
                >
                  {user ? "Enter Workspace" : "Try for Free (3 Papers)"}
                  <ChevronRight className="ml-3 w-5 h-5 opacity-50" />
                </Button>
                <Button
                  variant="outline"
                  size="xl"
                  onClick={() => setLocation("/how-it-works")}
                  className="h-16 px-12 rounded-[1.25rem] border-2 border-[#464646]/10 font-black text-xs uppercase tracking-[0.2em] hover:bg-white transition-all hover:scale-[1.02] active:scale-[0.98] text-[#464646]"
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
              <div className="relative p-1 md:p-2 rounded-[3.5rem] bg-gradient-to-b from-border/20 via-border/10 to-transparent border border-white/50 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] overflow-hidden">
                <div className="relative rounded-[2.8rem] overflow-hidden bg-white border border-border/10">
                  <img src="/mockup.png" alt="QuestionAI Platform" className="w-full h-auto opacity-100 group-hover:scale-[1.002] transition-transform duration-1000" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/[0.02] via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Status Indicator Overlay */}
                <div className="absolute bottom-10 left-10 hidden md:flex items-center gap-4 glass-card px-6 py-3 rounded-2xl border-white/60 bg-white/80 backdrop-blur-xl shadow-xl">
                  <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#464646]">AI Model Ready | 99.8% Accuracy</span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Logo Carousel Section */}
        <section className="py-6 bg-white border-y border-border/20 overflow-hidden relative">
          <div className="absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-white to-transparent z-10" />
          <div className="absolute inset-y-0 right-0 w-40 bg-gradient-to-l from-white to-transparent z-10" />
          <div className="max-w-7xl mx-auto px-6">
            <p className="text-center text-[9px] font-black text-[#464646]/40 uppercase tracking-[0.5em] mb-12">Validated by Leading Education Networks</p>
            <div className="logo-carousel-scroll flex items-center gap-24 md:gap-32 grayscale opacity-40 hover:opacity-100 transition-opacity duration-700">
              <span className="font-display font-black text-2xl tracking-tighter shrink-0">DELHI PUBLIC SCHOOL</span>
              <span className="font-display font-black text-2xl tracking-tighter shrink-0">KENDRIYA VIDYALAYA</span>
              <span className="font-display font-black text-2xl tracking-tighter shrink-0">AMITY SCHOOLS</span>
              <span className="font-display font-black text-2xl tracking-tighter shrink-0">DAV INSTITUTIONS</span>
              <span className="font-display font-black text-2xl tracking-tighter shrink-0">RYAN INTERNATIONAL</span>
              <span className="font-display font-black text-2xl tracking-tighter shrink-0">INDIAN ARMY SCHOOLS</span>
              {/* Duplicated for smooth loop */}
              <span className="font-display font-black text-2xl tracking-tighter shrink-0">DELHI PUBLIC SCHOOL</span>
              <span className="font-display font-black text-2xl tracking-tighter shrink-0">KENDRIYA VIDYALAYA</span>
              <span className="font-display font-black text-2xl tracking-tighter shrink-0">AMITY SCHOOLS</span>
            </div>
          </div>
        </section>


        {/* Bento Grid Features - Precision & Intelligence */}
        <section id="features" className="relative w-full py-20 px-6 bg-[#FCFCFC] scroll-mt-20">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-24 space-y-6">
              <h2 className="text-3xl md:text-5xl font-black font-display text-[#464646]">Purpose-built for Educators</h2>
              <p className="text-[#464646]/60 text-lg max-w-2xl mx-auto font-medium">Every feature is designed to handle the complexity of modern classrooms.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8">
              <div className="md:col-span-7">
                <FeatureBento
                  title="Advanced OCR Tuning"
                  desc="Proprietary engine tuned for handwritten notes, multi-line math, and complex scientific diagrams. No more manual typing."
                  className="h-full bg-primary/5 hover:bg-primary/[0.08]"
                  icon={Sparkles}
                />
              </div>
              <div className="md:col-span-5">
                <FeatureBento
                  title="Board Standards"
                  desc="CBSE, ICSE, and State Boards patterns pre-loaded for instant alignment. Perfect margins every time."
                  className="h-full bg-secondary/30"
                  icon={School}
                />
              </div>
              <div className="md:col-span-5">
                <FeatureBento
                  title="Time Reclaimed"
                  desc="Save 40+ minutes per paper. Focus on teaching while we handle the formatting and page logic."
                  className="h-full bg-secondary/30"
                  icon={Download}
                />
              </div>
              <div className="md:col-span-7">
                <FeatureBento
                  title="Institutional Library"
                  desc="Cloud-sync your question bank across your entire school department for seamless collaboration."
                  className="h-full bg-accent/10 hover:bg-accent/20"
                  icon={TrendingUp}
                />
              </div>
            </div>
            <div className="mt-20 text-center">
              <Button
                onClick={() => setLocation("/features")}
                className="h-16 px-16 rounded-[1.5rem] bg-white border-2 border-slate-200 text-slate-900 hover:bg-slate-50 font-black text-xs uppercase tracking-[0.2em] shadow-xl transition-all"
              >
                View All Capabilities <ArrowRight className="ml-3 w-5 h-5 text-primary" />
              </Button>
            </div>
          </div>
        </section>

        {/* Process Section - High Precision Workflow */}
        <section id="how-it-works" className="relative w-full py-20 bg-[#1A1C20] text-white flex items-center overflow-hidden px-6 scroll-mt-24">
          <div className="absolute inset-0 bg-grid opacity-[0.05] invert" />
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

          <div className="max-w-7xl mx-auto w-full pb-2 relative z-10">
            <div className="text-center mb-32 space-y-6">
              <h2 className="text-4xl md:text-5xl font-black font-display text-white tracking-tight">Industrial Strength Workflow</h2>
              <p className="text-white/40 text-lg max-w-xl mx-auto font-medium leading-relaxed">A linear, verified path from raw data to final production.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-32 relative">
              {/* Visual Flow Connector - Desktop */}
              <div className="hidden md:block absolute top-[60px] left-[15%] right-[15%] h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent z-0" />

              <ProcessStep num="01" title="Visual Capture" desc="Neural-enhanced scanning recognizes every detail of your source documents." />
              <ProcessStep num="02" title="AI Extraction" desc="Multimodal LLMs decode structure, math, and diagrams into editable blocks." />
              <ProcessStep num="03" title="Board Alignment" desc="Automated formatting aligns every question to selected board specifications." />
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </section>

        {/* Testimonials - Social Proof */}
        <section className="relative w-full py-20 px-6 bg-[#E9EAEA]/30">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-24 space-y-6">
              <h2 className="text-3xl md:text-5xl font-black font-display text-[#464646]">Trusted by Experts</h2>
              <p className="text-[#464646]/60 text-lg max-w-xl mx-auto font-medium">Join 2,000+ educators who are reclaiming their time.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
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

        {/* Pricing Section - Transparent Value */}
        <section id="pricing" className="relative w-full py-20 px-6 bg-[#FCFCFC] scroll-mt-24 border-y border-border/20">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-24 space-y-6">
              <h2 className="text-4xl md:text-5xl font-black font-display text-[#464646]">Paper Packs</h2>
              <p className="text-[#464646]/60 text-lg max-w-xl mx-auto font-medium leading-relaxed">No subscriptions. No friction. Buy papers as you need them.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">
              <div className="p-10 rounded-[2.5rem] border border-border/30 bg-white flex flex-col items-center text-center shadow-sm hover:shadow-xl transition-all duration-500 group">
                <h4 className="text-[10px] font-black font-display uppercase tracking-[0.3em] text-muted-foreground mb-8">Base Tier</h4>
                <p className="text-5xl font-black mb-10 text-[#464646]">Free</p>
                <ul className="space-y-5 mb-12 text-sm font-semibold text-[#464646]/70 text-left w-full flex-1">
                  <li className="flex items-center gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary" /> 3 Paper Generations</li>
                  <li className="flex items-center gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary" /> Standard OCR Engine</li>
                  <li className="flex items-center gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary" /> Basic Board Templates</li>
                  <li className="flex items-center gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary" /> Active Watermark</li>
                </ul>
                <Button variant="outline" className="w-full rounded-2xl h-14 border-2 font-black text-xs uppercase tracking-widest hover:bg-muted" onClick={() => setLocation("/auth")}>Get Started Free</Button>
              </div>
              <div className="p-10 rounded-[3rem] border-4 border-primary bg-white shadow-2xl shadow-primary/10 flex flex-col items-center text-center relative overflow-hidden z-10 scale-105">
                <div className="absolute top-6 right-8"><Zap className="w-6 h-6 text-primary fill-primary animate-pulse" /></div>
                <h4 className="text-[10px] font-black font-display uppercase tracking-[0.3em] text-primary mb-8">Starter Pack</h4>
                <p className="text-6xl font-black mb-10 text-[#464646]">₹99</p>
                <ul className="space-y-5 mb-12 text-sm font-bold text-[#464646] text-left w-full flex-1">
                  <li className="flex items-center gap-4"><Sparkles className="w-4 h-4 text-primary" /> 3 Professional Papers</li>
                  <li className="flex items-center gap-4"><Sparkles className="w-4 h-4 text-primary" /> No Watermark</li>
                  <li className="flex items-center gap-4"><Sparkles className="w-4 h-4 text-primary" /> AI-Powered OCR</li>
                  <li className="flex items-center gap-4"><Sparkles className="w-4 h-4 text-primary" /> Custom School Branding</li>
                </ul>
                <Button className="w-full rounded-2xl h-16 shadow-xl shadow-primary/25 font-black text-xs uppercase tracking-widest bg-primary hover:bg-primary/90" onClick={() => setLocation("/pricing")}>Buy This Pack</Button>
              </div>
              <div className="p-10 rounded-[2.5rem] border border-border/30 bg-white flex flex-col items-center text-center shadow-sm hover:shadow-xl transition-all duration-500">
                <h4 className="text-[10px] font-black font-display uppercase tracking-[0.3em] text-muted-foreground mb-8">Exam Pack</h4>
                <p className="text-5xl font-black mb-10 text-[#464646]">₹299</p>
                <ul className="space-y-5 mb-12 text-sm font-semibold text-[#464646]/70 text-left w-full flex-1">
                  <li className="flex items-center gap-3"><div className="w-1.5 h-1.5 rounded-full bg-[#464646]/30" /> 20 Professional Papers</li>
                  <li className="flex items-center gap-3"><div className="w-1.5 h-1.5 rounded-full bg-[#464646]/30" /> Priority Processing</li>
                  <li className="flex items-center gap-3"><div className="w-1.5 h-1.5 rounded-full bg-[#464646]/30" /> Full Template Access</li>
                  <li className="flex items-center gap-3"><div className="w-1.5 h-1.5 rounded-full bg-[#464646]/30" /> Never Expires</li>
                </ul>
                <Button variant="outline" className="w-full rounded-2xl h-14 border-2 font-black text-xs uppercase tracking-widest hover:bg-muted" onClick={() => setLocation("/pricing")}>Buy Best Value</Button>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section - Clean Accordion Style */}
        <section className="relative w-full py-20 px-6 bg-[#FCFCFC]">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-24 space-y-6">
              <h2 className="text-3xl md:text-4xl font-black font-display text-[#464646]">Frequently Asked Questions</h2>
              <p className="text-[#464646]/60 text-lg font-medium">Everything you need to know about our technology.</p>
            </div>
            <div className="space-y-4">
              <FaqItem
                q="How accurate is the handwriting recognition?"
                a="Our neural networks are trained on over 500,000 samples of teacher handwriting. We achieve 98%+ accuracy on clear script and offer an intuitive editor for quick corrections."
              />
              <FaqItem
                q="Does it support LaTeX for mathematical formulas?"
                a="Yes, our OCR automatically detects math symbols and converts them into high-quality LaTeX-rendered equations in your final PDF."
              />
              <FaqItem
                q="What board patterns are currently supported?"
                a="We currently support full patterns for CBSE (X & XII), ICSE, and several State Boards including Maharashtra, Karnataka, and UP."
              />
              <FaqItem
                q="Is institutional data kept private?"
                a="Security is our top priority. All uploads are encrypted in transit and at rest. Documents are processed in isolated environments and deleted immediately after generation."
              />
            </div>
          </div>
        </section>

        {/* CTA - Institutional Access */}
        <section className="relative w-full py-20 px-6 overflow-hidden">
          <div className="absolute inset-0 bg-grid opacity-[0.05] invert" />
          <motion.div
            whileHover={{ scale: 1.005 }}
            className="w-full max-w-6xl mx-auto bg-gradient-to-br from-[#FCC425] to-[#FAE29B] p-12 md:p-24 rounded-[4rem] text-center text-[#464646] shadow-2xl relative overflow-hidden group border-4 border-white/20"
          >
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/20 rounded-full blur-[100px] group-hover:scale-110 transition-transform duration-1000" />
            <div className="relative z-10 space-y-10">
              <h2 className="text-3xl md:text-5xl font-black font-display tracking-tight leading-tight">Ready to reclaim <br className="hidden md:block" /> your teaching hours?</h2>
              <p className="text-[#464646]/80 text-md md:text-lg font-bold max-w-xl mx-auto">Join the future of automated exam preparation today. Start with a free trial.</p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <Button
                  size="lg"
                  className="h-16 px-12 bg-[#464646] text-white hover:bg-black text-sm font-black uppercase tracking-[0.2em] rounded-2xl shadow-2xl transition-all"
                  onClick={() => setLocation("/auth")}
                >
                  Create Your First Paper
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="h-16 px-12 border-2 border-[#464646]/20 bg-transparent text-[#464646] hover:bg-[#464646]/10 text-sm font-black uppercase tracking-[0.2em] rounded-2xl transition-all"
                >
                  Schedule Department Demo
                </Button>
              </div>
            </div>
          </motion.div>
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
      <div className="w-24 h-24 rounded-[2rem] bg-white/5 border border-white/20 flex items-center justify-center text-4xl font-black font-display text-primary shadow-2xl backdrop-blur-sm group hover:border-primary transition-colors">
        {num}
      </div>
      <div className="space-y-3">
        <h3 className="text-xl md:text-2xl font-black font-display tracking-tight text-white">{title}</h3>
        <p className="text-white/40 text-base md:text-lg font-medium leading-relaxed max-w-[280px]">{desc}</p>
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
      className={`p-10 rounded-[2.5rem] border border-border/40 bg-card/40 backdrop-blur-sm shadow-sm flex flex-col justify-between group hover:border-primary/40 transition-all duration-500 overflow-hidden relative ${className}`}
    >
      <div className="absolute top-0 right-0 p-8 text-primary/10 group-hover:text-primary transition-colors duration-700">
        <Icon className="w-24 h-24 rotate-12" />
      </div>

      <div className="relative z-10">
        <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-10 text-primary border border-border/10">
          <Icon className="w-6 h-6" />
        </div>
        <h3 className="text-2xl font-display font-black tracking-tight mb-4 text-[#464646]">{title}</h3>
        <p className="text-[#464646]/60 text-base md:text-lg leading-relaxed font-medium max-w-sm">{desc}</p>
      </div>

      <div className="mt-10 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-primary opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all">
        Learn More <ChevronRight className="w-3 h-3" />
      </div>
    </motion.div>
  );
}

function FaqItem({ q, a }: { q: string, a: string }) {
  return (
    <div className="p-8 rounded-[2rem] border border-border/40 bg-card/60 hover:bg-white transition-colors duration-500">
      <h4 className="text-lg font-bold font-display mb-3 text-[#464646]">{q}</h4>
      <p className="text-[#464646]/60 text-sm md:text-base font-medium leading-relaxed">{a}</p>
    </div>
  )
}

function TestimonialCard({ name, role, content, avatar }: { name: string, role: string, content: string, avatar: string }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="p-10 rounded-[3rem] border border-border/40 bg-card/40 backdrop-blur-sm shadow-xl flex flex-col justify-between hover:bg-white transition-all duration-500"
    >
      <div className="space-y-6">
        <div className="flex gap-1 text-primary">
          <Sparkles className="w-4 h-4 fill-primary" />
          <Sparkles className="w-4 h-4 fill-primary" />
          <Sparkles className="w-4 h-4 fill-primary" />
          <Sparkles className="w-4 h-4 fill-primary" />
          <Sparkles className="w-4 h-4 fill-primary" />
        </div>
        <p className="text-base md:text-lg font-medium leading-relaxed italic text-[#464646]">"{content}"</p>
      </div>
      <div className="mt-10 flex items-center gap-4 border-t border-border/40 pt-8">
        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black text-sm">
          {avatar}
        </div>
        <div>
          <h5 className="font-black text-sm uppercase tracking-widest leading-none mb-1">{name}</h5>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{role}</p>
        </div>
      </div>
    </motion.div>
  )
}