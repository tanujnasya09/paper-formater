import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useCreateOrder, useVerifyPayment } from "@/hooks/use-payments";
import { CREDIT_PLANS } from "@shared/plans";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  CreditCard,
  QrCode,
  ShieldCheck,
  ArrowLeft,
  Loader2,
  ChevronRight,
  Lock,
  Zap,
  CheckCircle2,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export default function PaymentPage() {
  const { user } = useAuth();
  const [params] = useLocation();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const searchParams = new URLSearchParams(window.location.search);
  const planId = searchParams.get("plan");
  const plan = CREDIT_PLANS.find(p => p.id === planId) || CREDIT_PLANS[1]; // Default to Pro if not found

  const [method, setMethod] = useState<"card" | "qr">("card");
  const [isProcessing, setIsProcessing] = useState(false);

  // Form states for full production simulation
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");
  const [upiId, setUpiId] = useState("");

  const createOrder = useCreateOrder();
  const verifyPayment = useVerifyPayment();

  useEffect(() => {
    if (user) {
      setCardName(user.username || "");
    }
  }, [user]);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    if (method === "card") {
      if (cardNumber.replace(/\s/g, "").length < 12) {
        toast({ title: "Validation Error", description: "Please enter a valid card number.", variant: "destructive" });
        return;
      }
      if (!cardExpiry.includes("/")) {
        toast({ title: "Validation Error", description: "Expiry date must be in MM/YY format.", variant: "destructive" });
        return;
      }
      if (cardCvv.length < 3) {
        toast({ title: "Validation Error", description: "CVV must be at least 3 digits.", variant: "destructive" });
        return;
      }
    } else {
      if (upiId && !upiId.includes("@")) {
        toast({ title: "Validation Error", description: "Please enter a valid UPI ID.", variant: "destructive" });
        return;
      }
    }

    setIsProcessing(true);
    try {
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        toast({
          title: "Network Error",
          description: "Razorpay SDK failed to load. Please check your internet connection.",
          variant: "destructive",
        });
        setIsProcessing(false);
        return;
      }

      const order = await createOrder.mutateAsync(plan.id);

      if (order.isMock) {
        toast({
          title: "Processing Mock Payment",
          description: `Direct checkout using ${method === "card" ? "Card" : "UPI"} simulation. Verifying transaction...`,
        });
        await verifyPayment.mutateAsync({
          razorpay_order_id: order.orderId,
          razorpay_payment_id: `mock_pay_${Date.now()}`,
          razorpay_signature: "mock_signature",
        });
        toast({
          title: "Payment Successful!",
          description: "Your credits have been added to your account.",
        });
        setLocation("/dashboard");
        return;
      }

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "QuestionAI",
        description: `Purchase ${plan.name}`,
        order_id: order.orderId,
        handler: async function (response: any) {
          try {
            await verifyPayment.mutateAsync({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            toast({
              title: "Payment Successful!",
              description: "Your credits have been added to your account.",
            });
            setLocation("/dashboard");
          } catch (err: any) {
            toast({
              title: "Verification Failed",
              description: err.message || "Something went wrong.",
              variant: "destructive",
            });
          }
        },
        prefill: {
          name: cardName || user?.username,
          email: user?.email || "",
          method: method === "card" ? "card" : "upi",
          vpa: upiId || undefined,
        },
        theme: {
          color: "#6366f1",
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
          }
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error: any) {
      toast({
        title: "Order Creation Failed",
        description: error.message || "Could not initialize payment.",
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  const handleRazorpayOnly = async () => {
    setIsProcessing(true);
    try {
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        toast({
          title: "Network Error",
          description: "Razorpay SDK failed to load. Please check your internet connection.",
          variant: "destructive",
        });
        setIsProcessing(false);
        return;
      }

      const order = await createOrder.mutateAsync(plan.id);

      const options = {
        key: order.keyId || "rzp_test_mock",
        amount: order.amount,
        currency: order.currency,
        name: "QuestionAI",
        description: `Purchase ${plan.name}`,
        order_id: order.orderId,
        handler: async function (response: any) {
          try {
            await verifyPayment.mutateAsync({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            toast({
              title: "Payment Successful!",
              description: "Your credits have been added to your account.",
            });
            setLocation("/dashboard");
          } catch (err: any) {
            toast({
              title: "Verification Failed",
              description: err.message || "Something went wrong.",
              variant: "destructive",
            });
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: user?.username,
          email: user?.email || "",
        },
        theme: {
          color: "#6366f1",
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
          }
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error: any) {
      toast({
        title: "Order Creation Failed",
        description: error.message || "Could not initialize payment.",
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#0F172A] text-white font-sans selection:bg-indigo-500/30 overflow-x-hidden">
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-600/10 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <header className="flex items-center justify-between mb-16">
          <button
            onClick={() => window.history.back()}
            className="group flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
          >
            <div className="w-10 h-10 rounded-full border border-slate-800 flex items-center justify-center group-hover:border-slate-700 group-hover:bg-slate-800/50 transition-all">
              <ArrowLeft className="w-5 h-5" />
            </div>
            <span className="font-bold text-sm uppercase tracking-widest">Back to Pricing</span>
          </button>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Zap className="w-4 h-4 fill-white" />
            </div>
            <span className="font-display font-black text-xl tracking-tighter">QuestionAI</span>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Checkout Logic - Left Side */}
          <div className="lg:col-span-7 space-y-8">
            <section className="space-y-2">
              <h1 className="text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-none">
                Checkout
              </h1>
              <p className="text-slate-400 font-medium text-lg">
                Complete your transaction securely to unlock premium features.
              </p>
            </section>

            {/* Payment Methods */}
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setMethod("card")}
                className={cn(
                  "p-6 rounded-[2rem] border-2 transition-all duration-500 text-left relative overflow-hidden group",
                  method === "card"
                    ? "bg-indigo-600/10 border-indigo-500 shadow-2xl shadow-indigo-500/20"
                    : "bg-slate-900/40 border-slate-800 hover:border-slate-700"
                )}
              >
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-all duration-500",
                  method === "card" ? "bg-indigo-500 text-white" : "bg-slate-800 text-slate-400 group-hover:bg-slate-700"
                )}>
                  <CreditCard className="w-6 h-6" />
                </div>
                <h3 className="font-black text-lg mb-1">Debit / Credit Card</h3>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Visa, Mastercard, Amex</p>

                {method === "card" && (
                  <motion.div
                    layoutId="active-method"
                    className="absolute top-4 right-4 text-indigo-400"
                  >
                    <CheckCircle2 className="w-6 h-6 fill-indigo-400 text-[#0F172A]" />
                  </motion.div>
                )}
              </button>

              <button
                onClick={() => setMethod("qr")}
                className={cn(
                  "p-6 rounded-[2rem] border-2 transition-all duration-500 text-left relative overflow-hidden group",
                  method === "qr"
                    ? "bg-emerald-600/10 border-emerald-500 shadow-2xl shadow-emerald-500/20"
                    : "bg-slate-900/40 border-slate-800 hover:border-slate-700"
                )}
              >
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-all duration-500",
                  method === "qr" ? "bg-emerald-500 text-white" : "bg-slate-800 text-slate-400 group-hover:bg-slate-700"
                )}>
                  <QrCode className="w-6 h-6" />
                </div>
                <h3 className="font-black text-lg mb-1">UPI & QR Code</h3>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">GPay, PhonePe, Paytm</p>

                {method === "qr" && (
                  <motion.div
                    layoutId="active-method"
                    className="absolute top-4 right-4 text-emerald-400"
                  >
                    <CheckCircle2 className="w-6 h-6 fill-emerald-400 text-[#0F172A]" />
                  </motion.div>
                )}
              </button>
            </div>

            {/* Form Simulation Area */}
            <Card className="bg-slate-900/40 backdrop-blur-xl border-slate-800 rounded-[2.5rem] p-10 overflow-hidden relative">
              <AnimatePresence mode="wait">
                {method === "card" ? (
                  <motion.div
                    key="card-form"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-8"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-display font-black text-2xl">Card Details</h4>
                      <Lock className="w-4 h-4 text-slate-500" />
                    </div>

                    <div className="space-y-6">
                      {/* Placeholder for Card UI - Looks cooler */}
                      <div className="h-52 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl p-8 flex flex-col justify-between shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8">
                          <svg className="w-12 h-12" viewBox="0 0 48 48" fill="none"><path d="M45 35c0 2.209-1.791 4-4 4H7c-2.209 0-4-1.791-4-4V13c0-2.209 1.791-4 4-4h34c2.209 0 4 1.791 4 4v22z" fill="#fff" fillOpacity=".1" /><path d="M11 25.54h3a1 1 0 000-2h-3a1 1 0 000 2zM19 25.54h3a1 1 0 000-2h-3a1 1 0 000 2zM27 25.54h3a1 1 0 000-2h-3a1 1 0 000 2zM35 25.54h3a1 1 0 000-2h-3a1 1 0 000 2z" fill="#fff" /><circle cx="34" cy="18" r="4" fill="#6366f1" /></svg>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Card Number</p>
                          <p className="text-2xl font-mono tracking-widest text-white">
                            {cardNumber ? cardNumber : "•••• •••• •••• ••••"}
                          </p>
                        </div>
                        <div className="flex justify-between items-end">
                          <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Card Holder</p>
                            <p className="text-sm font-bold text-white uppercase tracking-wider">
                              {cardName || "YOUR NAME"}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Expires</p>
                            <p className="text-sm font-bold text-white tracking-widest">{cardExpiry || "MM/YY"}</p>
                          </div>
                        </div>
                      </div>

                      {/* Interactive Form Fields */}
                      <div className="space-y-4">
                        <div>
                          <label className="text-xs font-black uppercase tracking-wider text-slate-400 block mb-2">Card Number</label>
                          <input
                            type="text"
                            maxLength={19}
                            placeholder="4532 0154 8754 1121"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            className="w-full bg-slate-800/60 border border-slate-700 text-white rounded-xl p-3 text-sm font-bold outline-none focus:border-primary/50"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-black uppercase tracking-wider text-slate-400 block mb-2">Expiry Date</label>
                            <input
                              type="text"
                              placeholder="12/28"
                              maxLength={5}
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              className="w-full bg-slate-800/60 border border-slate-700 text-white rounded-xl p-3 text-sm font-bold outline-none focus:border-primary/50"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-black uppercase tracking-wider text-slate-400 block mb-2">CVV</label>
                            <input
                              type="text"
                              placeholder="123"
                              maxLength={4}
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value)}
                              className="w-full bg-slate-800/60 border border-slate-700 text-white rounded-xl p-3 text-sm font-bold outline-none focus:border-primary/50"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-black uppercase tracking-wider text-slate-400 block mb-2">Cardholder Name</label>
                          <input
                            type="text"
                            placeholder="Full Name"
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                            className="w-full bg-slate-800/60 border border-slate-700 text-white rounded-xl p-3 text-sm font-bold outline-none focus:border-primary/50"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="qr-form"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="flex flex-col items-center py-6 space-y-8"
                  >
                    <div className="w-56 h-56 bg-white p-4 rounded-3xl shadow-2xl relative group">
                      <div className="absolute inset-0 bg-emerald-500/20 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-full h-full border-4 border-slate-100 rounded-2xl flex items-center justify-center bg-slate-50 relative z-10">
                        <QrCode className="w-32 h-32 text-slate-800" />
                      </div>
                    </div>
                    <div className="text-center space-y-2">
                      <h4 className="font-display font-black text-2xl">Scan & Pay</h4>
                      <p className="text-slate-400 font-medium max-w-xs mx-auto">Use any UPI app like GPay, PhonePe, or BHIM to pay instantly.</p>
                    </div>
                    <div className="w-full space-y-4 max-w-xs">
                      <label className="text-xs font-black uppercase tracking-wider text-slate-400 block mb-2 text-center">Or Pay using UPI ID</label>
                      <input
                        type="text"
                        placeholder="teacher@okicici"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full bg-slate-800/60 border border-slate-700 text-white rounded-xl p-3 text-sm font-bold outline-none focus:border-primary/50 text-center"
                      />
                    </div>
                    <div className="flex gap-4">
                      {["GPay", "PhonePe", "Paytm"].map(app => (
                        <div key={app} className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-[10px] font-black uppercase tracking-widest text-slate-400">
                          {app}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>


              <div className="mt-12 pt-10 border-t border-slate-800 space-y-6">
                <Button
                  onClick={handlePayment}
                  disabled={isProcessing}
                  className={cn(
                    "w-full h-18 rounded-2xl text-lg font-black uppercase tracking-[0.1em] transition-all duration-500 shadow-2xl",
                    method === "card"
                      ? "bg-indigo-500 hover:bg-indigo-400 shadow-indigo-500/40"
                      : "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/40"
                  )}
                >
                  {isProcessing ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <>Pay ₹{plan.price} Now <ChevronRight className="ml-2 w-5 h-5" /></>
                  )}
                </Button>

                <Button
                  onClick={handleRazorpayOnly}
                  disabled={isProcessing}
                  className="w-full h-18 rounded-2xl text-lg font-black uppercase tracking-[0.1em] bg-slate-800 hover:bg-slate-700 text-white shadow-2xl border border-slate-700 flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <>Pay with Razorpay Overlay <ChevronRight className="w-5 h-5" /></>
                  )}
                </Button>

                <div className="flex items-center justify-center gap-6 text-slate-500">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">SSL Encrypted</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Secure Payment</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>


          <div className="lg:col-span-5 space-y-8 h-fit lg:sticky lg:top-12">
            <Card className="bg-white text-slate-900 rounded-[2.5rem] p-10 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] overflow-hidden relative border-none">
              <div className="absolute top-0 right-0 p-10 opacity-10">
                <Zap className="w-32 h-32 fill-indigo-600" />
              </div>

              <div className="relative z-10 space-y-8">
                <div>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Order Summary</h4>
                  <h3 className="text-4xl font-black font-display tracking-tight leading-none">{plan.name}</h3>
                </div>

                <div className="space-y-4">
                  {plan.features.map((feature, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center mt-0.5 shrink-0">
                        <CheckCircle2 className="w-3 h-3" />
                      </div>
                      <span className="text-sm font-bold text-slate-600 leading-relaxed">{feature}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-8 border-t border-slate-100 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Base price</span>
                    <span className="text-lg font-bold text-slate-900">₹{plan.price}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Taxes (0%)</span>
                    <span className="text-lg font-bold text-slate-900">₹0</span>
                  </div>
                  <div className="pt-4 flex justify-between items-end">
                    <span className="text-lg font-black font-display uppercase tracking-widest text-slate-900">Total</span>
                    <div className="text-right">
                      <span className="text-4xl font-black font-display text-indigo-600">₹{plan.price}</span>
                      <p className="text-[10px] font-black text-slate-300 uppercase">One-time payment</p>
                    </div>
                  </div>
                </div>

                <div className="bg-indigo-50/50 rounded-2xl p-6 flex gap-4 items-start border border-indigo-100/50">
                  <Info className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                  <p className="text-xs font-bold text-indigo-900/60 leading-relaxed">
                    Credits never expire and can be used for any premium board template or high-res OCR scan.
                  </p>
                </div>
              </div>
            </Card>

            {/* Testimonials or Trust Badges */}
            <div className="px-4 space-y-6">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-[#0F172A] bg-slate-800 flex items-center justify-center text-[10px] font-bold overflow-hidden shadow-xl">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`} alt="user" />
                  </div>
                ))}
                <div className="w-10 h-10 rounded-full border-2 border-[#0F172A] bg-indigo-500 flex items-center justify-center text-[10px] font-black shadow-xl">
                  +2k
                </div>
              </div>
              <p className="text-slate-500 text-xs font-bold leading-relaxed italic">
                "QuestionAI transformed how I prepare exam papers. The OCR is incredibly fast and the premium templates are beautiful."
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
