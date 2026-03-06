import { Layout } from "@/components/layout";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Check, Loader2, Zap, Sparkles, Globe, Shield, Star, ChevronRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useCreateOrder, useVerifyPayment } from "@/hooks/use-payments";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { CREDIT_PLANS, SUBSCRIPTION_PLANS, Plan } from "@shared/plans";

export default function PublicPricing() {
  const { user } = useAuth();
  const { toast } = useToast();
  const createOrder = useCreateOrder();
  const verifyPayment = useVerifyPayment();
  const [, setLocation] = useLocation();

  const handleBuy = async (planId: string) => {
    if (!user) {
      setLocation("/auth");
      return;
    }

    try {
      const order = await createOrder.mutateAsync(planId);

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "QuestionAI",
        description: "Purchase Paper Pack",
        order_id: order.orderId,
        handler: async function (response: any) {
          try {
            await verifyPayment.mutateAsync({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            toast({
              title: "Purchase Successful!",
              description: "Credits have been added to your account.",
            });
            setLocation("/billing");
          } catch (err: any) {
            toast({
              title: "Verification Failed",
              description: err.message || "Payment verification failed.",
              variant: "destructive",
            });
          }
        },
        prefill: {
          name: user.username,
          email: user.email || "",
        },
        theme: {
          color: "#FC5301",
        },
        modal: {
          ondismiss: function () {
            toast({
              title: "Payment Cancelled",
              description: "You closed the payment window.",
            });
          }
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error: any) {
      toast({
        title: "Purchase Failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <Layout fullBleed={true}>
      <div className="relative min-h-screen bg-[#FCFCFC]">
        {/* Cinematic Header */}
        <section className="relative pt-32 pb-24 px-6 overflow-hidden">
          {/* Background Mesh */}
          <div className="absolute inset-0 bg-mesh opacity-40 -z-10" />
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] -z-10 animate-pulse" />

          <div className="max-w-7xl mx-auto text-center space-y-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-[0.3em] mb-4 border border-primary/20 backdrop-blur-md"
            >
              <Zap className="w-3 h-3 fill-primary" />
              Transparent Licensing
            </motion.div>
            <h1 className="text-6xl md:text-8xl font-display font-black tracking-tight leading-[1] text-slate-900">
              Simple Value. <br />
              <span className="text-gradient italic">Zero Traps.</span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-500 max-w-2xl mx-auto font-medium leading-relaxed">
              Choose the plan that matches your teaching volume. No recurring fees, just results.
            </p>
          </div>
        </section>

        {/* Pricing Grid */}
        <section className="max-w-7xl mx-auto px-6 pb-40">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {CREDIT_PLANS.map((plan, idx) => (
              <PricingCard
                key={plan.id}
                plan={plan}
                idx={idx}
                onBuy={() => handleBuy(plan.id)}
                isLoading={createOrder.isPending || verifyPayment.isPending}
              />
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section className="bg-slate-900 py-32 px-6 relative overflow-hidden text-white">
          <div className="absolute inset-0 bg-grid opacity-[0.05] invert" />
          <div className="max-w-4xl mx-auto relative z-10">
            <div className="text-center mb-24 space-y-6">
              <h2 className="text-3xl md:text-5xl font-black font-display tracking-tight text-white">Common Questions</h2>
              <p className="text-white/40 text-lg font-medium">Everything you need to know about our credits and licensing.</p>
            </div>
            <div className="space-y-6">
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
        <section className="py-24 px-6 text-center">
          <div className="max-w-3xl mx-auto space-y-10">
            <div className="flex justify-center -space-x-4">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="w-14 h-14 rounded-full border-4 border-white bg-slate-100 flex items-center justify-center text-xs font-black text-slate-400">
                  U{i}
                </div>
              ))}
            </div>
            <h3 className="text-2xl font-black font-display text-slate-900 tracking-tight leading-relaxed">
              "QuestionAI is the first tool that actually understands <br className="hidden md:block" /> how Indian Boards format exams."
            </h3>
            <p className="text-sm font-black uppercase tracking-[0.3em] text-primary">— 2,000+ Educators Empowered</p>
          </div>
        </section>
      </div>
    </Layout>
  );
}

function PricingCard({ plan, idx, onBuy, isLoading }: { plan: Plan, idx: number, onBuy: () => void, isLoading: boolean }) {
  const isBest = plan.id === "pro";
  const isFree = plan.price === 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: idx * 0.1 }}
      className={`relative h-full flex flex-col group ${isBest ? 'z-10 scale-105' : ''}`}
    >
      {isBest && (
        <div className="absolute -top-6 left-0 right-0 z-20 flex justify-center">
          <motion.span
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="bg-slate-900 text-white text-[9px] font-black uppercase tracking-[0.3em] px-6 py-2 rounded-full shadow-2xl block border border-white/20"
          >
            Recommended Choice
          </motion.span>
        </div>
      )}

      <Card className={`
        h-full flex flex-col rounded-[3.5rem] p-4 transition-all duration-500 relative overflow-hidden group spotlight
        ${isBest ? 'border-primary/40 border-2 bg-white shadow-[0_40px_80px_-15px_rgba(252,196,37,0.15)]' : 'border-slate-200/60 border bg-white shadow-sm hover:shadow-xl'}
      `}>
        {isBest && (
          <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-10 transition-opacity">
            <Zap className="w-48 h-48 text-primary rotate-12" />
          </div>
        )}

        <CardHeader className="text-center pb-12 pt-14 space-y-6">
          <CardTitle className="text-xs font-black font-display uppercase tracking-[0.4em] text-slate-400">{plan.name}</CardTitle>
          <div className="flex flex-col items-center">
            <span className="text-7xl font-black font-display tracking-tight leading-none text-slate-900">
              {isFree ? "Free" : `₹${plan.price}`}
            </span>
            {!isFree && <span className="text-[10px] font-black uppercase tracking-widest text-[#464646]/30 mt-4">One-time payment</span>}
          </div>
          <CardDescription className="text-lg font-bold text-slate-500 leading-relaxed px-4 h-16 line-clamp-2">
            {plan.description}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col px-10 pb-12">
          <div className="space-y-6 mb-16 flex-1 pt-8 border-t border-slate-50">
            {plan.features.map((feature: string, i: number) => (
              <li key={i} className="flex items-center text-sm font-bold text-slate-600 list-none group-hover:translate-x-1 transition-transform">
                <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center mr-5 shrink-0 border border-slate-100 group-hover:bg-primary/10 group-hover:border-primary/20">
                  <Check className="w-4 h-4 text-slate-400 group-hover:text-primary" />
                </div>
                {feature}
              </li>
            ))}
          </div>

          <Button
            size="xl"
            className={cn(
              "w-full h-16 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl transition-all",
              isBest ? "bg-primary text-[#464646] hover:bg-primary/90 shadow-primary/20" : "bg-slate-900 text-white hover:bg-black"
            )}
            disabled={isFree || isLoading}
            onClick={onBuy}
          >
            {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : isFree ? "Get Started Free" : "Buy This Pack"}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function FaqItem({ q, a }: { q: string, a: string }) {
  return (
    <div className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 hover:border-primary/40 transition-all duration-500 group">
      <h4 className="text-xl font-black font-display mb-4 text-white group-hover:text-primary transition-colors">{q}</h4>
      <p className="text-white/40 text-base font-medium leading-relaxed">{a}</p>
    </div>
  )
}
