import { Layout } from "@/components/layout";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Check, Loader2, Zap, Sparkles, Globe, Shield, Star, ChevronRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { CREDIT_PLANS, SUBSCRIPTION_PLANS, Plan } from "@shared/plans";

export default function PublicPricing() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleBuy = (planId: string) => {
    if (!user) {
      setLocation("/auth");
      return;
    }
    window.location.href = `/payment?plan=${planId}`;
  };

  return (
    <Layout fullBleed={true}>
      <div className="relative min-h-screen bg-[#FCFCFC]">
        {/* Header */}
        <section className="relative pt-32 pb-24 px-6 overflow-hidden bg-white">
          {/* Cinematic Background */}
          <div className="absolute inset-0 bg-grid opacity-[0.03] -z-10" />
          <div className="absolute -top-24 left-1/4 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] -z-10 animate-pulse" />
          <div className="absolute top-1/4 -right-24 w-[400px] h-[400px] bg-indigo-100 rounded-full blur-[100px] -z-10 opacity-60" />

          <div className="max-w-7xl mx-auto text-center relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/5 text-primary text-[10px] font-bold uppercase tracking-widest mb-6 border border-primary/10 backdrop-blur-sm">
                <Zap className="w-3 h-3 fill-primary" />
                Transparent Licensing
              </span>
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-slate-900 mb-8 leading-[1.1]">
                Simple Value. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-indigo-600">Zero Traps.</span>
              </h1>
              <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto font-normal leading-relaxed">
                Choose the plan that matches your teaching volume. No recurring fees, just professional results.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Pricing Grid */}
        <section className="max-w-7xl mx-auto px-6 pb-24 relative">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 items-stretch">
            {CREDIT_PLANS.map((plan, idx) => (
              <PricingCard
                key={plan.id}
                plan={plan}
                idx={idx}
                onBuy={() => handleBuy(plan.id)}
              />
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section className="bg-slate-50 border-y border-slate-200 py-32 px-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16 space-y-4">
              <span className="text-primary text-[10px] font-bold uppercase tracking-widest">Support & Guidance</span>
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900">Common Questions</h2>
              <p className="text-slate-500 text-lg font-normal max-w-2xl mx-auto leading-relaxed">
                Everything you need to know about our credits, licensing, and professional output.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <FaqItem
                q="Do my papers expire?"
                a="No, purchased paper packs never expire. You can use your generations today, next month, or even next year. Any unused free trials also roll over."
              />
              <FaqItem
                q="What counts as one 'Paper'?"
                a="Each paper generation allows you to create one high-resolution, board-compliant PDF. You can edit and re-download the same paper as many times as you like without spending more."
              />
              <FaqItem
                q="Is there a subscription option?"
                a="For high-volume schools, we offer an 'Institutional License' with unlimited OCR and paper generations. Contact us for school-wide setup."
              />
              <FaqItem
                q="Can I get a refund for unused packs?"
                a="We offer a 7-day no-questions-asked refund policy for any unused paper packs. We want you to be 100% confident in your professional output."
              />
            </div>
          </div>
        </section>

        {/* Social Proof Footer */}
        <section className="py-24 px-6 text-center bg-white">
          <div className="max-w-4xl mx-auto">
            <div className="mb-12 flex justify-center gap-1 text-amber-400">
              {[1, 2, 3, 4, 5].map((i) => <Star key={i} className="w-5 h-5 fill-current" />)}
            </div>
            <h3 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight leading-relaxed italic mb-8">
              "QuestionAI is the first tool that actually understands <br className="hidden md:block" /> how Indian Boards format exams."
            </h3>
            <div className="flex items-center justify-center gap-4">
              <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200" />
              <div className="text-left">
                <p className="font-bold text-slate-900 leading-none mb-1">Rohan Sharma</p>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">HOD Physics, Delhi Public School</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}

function PricingCard({ plan, idx, onBuy }: { plan: Plan, idx: number, onBuy: () => void }) {
  const isBest = plan.id === "pro";
  const isFree = plan.price === 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: idx * 0.05 }}
      className={`relative h-full flex flex-col group`}
    >
      <Card className={cn(
        "h-full flex flex-col transition-all duration-500 relative bg-white rounded-2xl overflow-hidden",
        isBest ? "border-primary border-2 shadow-2xl shadow-primary/10" : "border-slate-200 shadow-sm hover:shadow-xl hover:shadow-slate-200/50"
      )}>
        {isBest && (
          <div className="absolute top-0 right-0 p-0 overflow-hidden w-32 h-32 pointer-events-none">
            <div className="absolute top-[22px] right-[-32px] rotate-45 bg-primary text-white text-[9px] font-bold uppercase tracking-widest py-1.5 px-12 shadow-sm">
              Popular
            </div>
          </div>
        )}

        <div className="p-8 pb-0 text-left">
          <span className={cn(
            "text-[10px] font-bold uppercase tracking-[0.2em] mb-6 block",
            isBest ? "text-primary" : "text-slate-400"
          )}>
            {plan.name}
          </span>
          <div className="flex items-baseline gap-1.5 mb-3">
            {!isFree && <span className="text-2xl font-bold text-slate-900 align-top">₹</span>}
            <span className="text-6xl font-bold tracking-tighter text-slate-900">
              {isFree ? "Free" : plan.price}
            </span>
            <span className="text-sm font-medium text-slate-400">/ pack</span>
          </div>
          <p className="text-sm font-normal text-slate-500 leading-relaxed h-12">
            {plan.description}
          </p>
        </div>

        <div className="p-8 flex-1 flex flex-col">
          <div className="space-y-4 mb-10 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4">What's Included</p>
            {plan.features.map((feature: string, i: number) => (
              <li key={i} className="flex items-start text-sm font-medium text-slate-600 list-none group/feat">
                <div className={cn(
                  "w-5 h-5 rounded-full flex items-center justify-center mr-3 shrink-0 transition-colors",
                  isBest ? "bg-primary/10 text-primary" : "bg-slate-100 text-slate-400"
                )}>
                  <Check className="w-3 h-3" />
                </div>
                <span className="leading-tight group-hover/feat:text-slate-900 transition-colors">{feature}</span>
              </li>
            ))}
          </div>

          <Button
            className={cn(
              "w-full h-12 rounded-lg font-bold text-sm tracking-tight transition-all duration-300",
              isBest ? "bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20" : "bg-slate-900 text-white hover:bg-slate-800"
            )}
            disabled={isFree}
            onClick={onBuy}
          >
            {isFree ? "Default Plan" : `Upgrade to ${plan.name}`}
            {!isFree && <ChevronRight className="w-4 h-4 ml-2" />}
          </Button>
          
          <p className="text-center mt-4 text-[10px] text-slate-400 font-medium uppercase tracking-wider">
            {isFree ? "Standard Support" : "Priority Cloud Support"}
          </p>
        </div>
      </Card>
    </motion.div>
  );
}

function FaqItem({ q, a }: { q: string, a: string }) {
  return (
    <div className="p-8 rounded-xl bg-white border border-slate-200 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 group">
      <h4 className="text-lg font-bold mb-3 text-slate-900 group-hover:text-primary transition-colors">{q}</h4>
      <p className="text-slate-500 text-sm font-normal leading-relaxed">{a}</p>
    </div>
  )
}
