import { Layout } from "@/components/layout";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Check, Loader2, Zap } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useCreateOrder, useVerifyPayment } from "@/hooks/use-payments";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function Pricing() {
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
      // 1. Create Order
      const order = await createOrder.mutateAsync(planId);

      // 2. MOCK Payment Flow (Since we don't have Razorpay frontend script in this setup)
      // In production, you would open Razorpay modal here
      // For MVP demo, we just verify immediately

      const mockPayment = {
        orderId: order.orderId,
        paymentId: `pay_${Math.random().toString(36).substr(2, 9)}`,
        signature: "mock_signature"
      };

      await verifyPayment.mutateAsync(mockPayment);

      toast({
        title: "Purchase Successful!",
        description: "Credits have been added to your account.",
      });

    } catch (error) {
      toast({
        title: "Purchase Failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <Layout>
      <div className="relative min-h-screen">
        {/* Background Mesh */}
        <div className="absolute inset-0 bg-mesh -z-10" />

        <div className="text-center pt-32 pb-24 space-y-8 px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-[0.3em] mb-4 border border-primary/20 backdrop-blur-md"
          >
            <Zap className="w-3 h-3 fill-primary" />
            Transparent Licensing
          </motion.div>
          <h1 className="text-6xl md:text-8xl font-display font-black tracking-[-0.04em] leading-[1] max-w-4xl mx-auto">
            Simple Value. <br />
            <span className="text-gradient">Zero Subscriptions.</span>
          </h1>
          <p className="text-xl md:text-2xl text-[#464646]/70 max-w-2xl mx-auto font-medium leading-relaxed">
            One-time credit packs for educators who value their time. No recurring traps, just results.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-7xl mx-auto px-6 pb-40">
          <PricingCard
            title="Trial"
            price="Free"
            description="Experience the neural engine"
            features={["1 Question Paper Credit", "Standard OCR Speed", "Standard PDF Export", "Global Paper Bank"]}
            buttonText="Current Plan"
            disabled={true}
          />

          <PricingCard
            title="Individual"
            price="₹99"
            description="10 Professional Papers"
            features={["10 Paper Credits", "Priority Neural OCR", "Custom Branding", "Email Support", "Advanced Layouts"]}
            buttonText="Get Credits"
            recommended={true}
            onClick={() => handleBuy("pack_10")}
            isLoading={createOrder.isPending || verifyPayment.isPending}
          />

          <PricingCard
            title="Department"
            price="₹499"
            description="Institutional Scale"
            features={["100 Paper Credits", "Administrative Dashboard", "School-wide Branding", "Concierge Support", "Mass PDF Export"]}
            buttonText="Buy Bulk"
            onClick={() => handleBuy("pack_100")}
            isLoading={createOrder.isPending || verifyPayment.isPending}
          />
        </div>
      </div>
    </Layout>
  );
}

interface PricingCardProps {
  title: string;
  price: string;
  description: string;
  features: string[];
  buttonText: string;
  recommended?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  isLoading?: boolean;
}

function PricingCard({ title, price, description, features, buttonText, recommended, disabled, onClick, isLoading }: PricingCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -8 }}
      className={`relative h-full flex flex-col group ${recommended ? 'z-10' : ''}`}
    >
      {recommended && (
        <div className="absolute -top-6 left-0 right-0 z-20 flex justify-center">
          <motion.span
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="bg-[#464646] text-white text-[9px] font-black uppercase tracking-[0.3em] px-6 py-2 rounded-full shadow-2xl block border border-white/20"
          >
            Institutional Choice
          </motion.span>
        </div>
      )}

      <Card className={`
        h-full flex flex-col rounded-[3.5rem] p-4 transition-all duration-500 relative overflow-hidden group spotlight
        ${recommended ? 'border-primary/40 border-2 bg-white shadow-[0_40px_80px_-15px_rgba(252,196,37,0.15)] backdrop-blur-xl' : 'border-border/20 border bg-white shadow-sm hover:shadow-xl'}
      `}>
        {recommended && (
          <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
            <Zap className="w-48 h-48 text-primary rotate-12" />
          </div>
        )}

        <CardHeader className="text-center pb-12 pt-14 space-y-6">
          <CardTitle className="text-xs font-black font-display uppercase tracking-[0.4em] text-[#464646]/40">{title}</CardTitle>
          <div className="flex flex-col items-center">
            <span className="text-7xl font-black font-display tracking-tight leading-none text-[#464646]">{price}</span>
            {price !== "Free" && <span className="text-[10px] font-black uppercase tracking-widest text-[#464646]/40 mt-3">One-time payment</span>}
          </div>
          <CardDescription className="text-lg font-bold text-[#464646]/60 leading-relaxed px-4">{description}</CardDescription>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col px-10 pb-12">
          <div className="space-y-6 mb-16 flex-1 pt-8 border-t border-border/10">
            {features.map((feature: string, i: number) => (
              <li key={i} className="flex items-center text-sm font-bold text-[#464646]/70 list-none group-hover:translate-x-1 transition-transform">
                <div className="w-8 h-8 rounded-full bg-emerald-500/5 flex items-center justify-center mr-5 shrink-0 border border-emerald-500/10">
                  <Check className="w-4 h-4 text-emerald-500" />
                </div>
                {feature}
              </li>
            ))}
          </div>

          <Button
            size="xl"
            className={cn(
              "w-full h-16 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.3em] shadow-2xl transition-all spotlight",
              recommended ? "bg-primary text-[#464646] hover:bg-primary/90 shadow-primary/20" : "bg-[#464646] text-white hover:bg-black"
            )}
            disabled={disabled || isLoading}
            onClick={onClick}
          >
            {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : buttonText}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}
