import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Check, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useCreateOrder, useVerifyPayment } from "@/hooks/use-payments";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function Pricing() {
  const { user } = useAuth();
  const { toast } = useToast();
  const createOrder = useCreateOrder();
  const verifyPayment = useVerifyPayment();

  const handleBuy = async (planId: string) => {
    if (!user) {
      window.location.href = "/api/login";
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
      <div className="text-center mb-16 space-y-4">
        <h1 className="text-4xl md:text-5xl font-display font-bold">Simple, Transparent Pricing</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Start for free, pay as you grow. No subscription needed.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto px-4">
        <PricingCard 
          title="Starter"
          price="Free"
          description="Perfect for trying it out"
          features={["1 Question Paper", "Basic OCR", "Standard PDF Template"]}
          buttonText="Current Plan"
          disabled={true}
        />
        
        <PricingCard 
          title="Teacher Pack"
          price="₹99"
          description="10 Question Papers"
          features={["10 Papers Credit", "Priority OCR", "No Watermark", "Email Support"]}
          buttonText="Buy Pack"
          recommended={true}
          onClick={() => handleBuy("pack_10")}
          isLoading={createOrder.isPending || verifyPayment.isPending}
        />
        
        <PricingCard 
          title="School Bulk"
          price="₹499"
          description="100 Question Papers"
          features={["100 Papers Credit", "Team Dashboard", "Custom Branding", "Priority Support"]}
          buttonText="Buy Bulk"
          onClick={() => handleBuy("pack_100")}
          isLoading={createOrder.isPending || verifyPayment.isPending}
        />
      </div>
    </Layout>
  );
}

function PricingCard({ title, price, description, features, buttonText, recommended, disabled, onClick, isLoading }: any) {
  return (
    <motion.div 
      whileHover={{ y: -8 }}
      className={`relative ${recommended ? 'z-10' : ''}`}
    >
      {recommended && (
        <div className="absolute -top-4 left-0 right-0 flex justify-center">
          <span className="bg-primary text-primary-foreground text-sm font-bold px-3 py-1 rounded-full shadow-lg">
            Most Popular
          </span>
        </div>
      )}
      
      <Card className={`
        h-full flex flex-col
        ${recommended ? 'border-primary ring-4 ring-primary/5 shadow-xl' : 'border-border shadow-md'}
      `}>
        <CardHeader className="text-center pb-8 pt-10">
          <CardTitle className="text-2xl font-display">{title}</CardTitle>
          <div className="mt-4 mb-2">
            <span className="text-4xl font-bold">{price}</span>
          </div>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col">
          <ul className="space-y-4 mb-8 flex-1">
            {features.map((feature: string, i: number) => (
              <li key={i} className="flex items-center text-sm text-muted-foreground">
                <Check className="w-5 h-5 text-green-500 mr-3 shrink-0" />
                {feature}
              </li>
            ))}
          </ul>
          
          <Button 
            className="w-full h-12 text-base" 
            variant={recommended ? "default" : "outline"}
            disabled={disabled || isLoading}
            onClick={onClick}
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : buttonText}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}
