import { useAuth } from "@/hooks/use-auth";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
    CreditCard,
    History,
    Zap,
    CheckCircle2,
    AlertCircle,
    ArrowUpRight,
    Loader2,
    Gem,
    ArrowRight
} from "lucide-react";
import { motion } from "framer-motion";
import { useCreateOrder, useVerifyPayment, usePayments } from "@/hooks/use-payments";
import { useToast } from "@/hooks/use-toast";
import { CREDIT_PLANS, RESTRICTIONS } from "@shared/plans";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

export default function BillingPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const { data: payments, isLoading: isLoadingPayments } = usePayments();
    const createOrder = useCreateOrder();
    const verifyPayment = useVerifyPayment();

    if (!user) return null;

    const handleBuy = async (planId: string) => {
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
                            title: "Credits Added!",
                            description: "Your balance has been updated successfully.",
                        });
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
                    color: "#3b82f6",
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
                title: "Payment Error",
                description: error.message || "Something went wrong.",
                variant: "destructive"
            });
        }
    };

    const restriction = user.isPremium ? RESTRICTIONS.paid : RESTRICTIONS.free;

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-8 pb-20">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div>
                        <h1 className="text-4xl font-black font-display text-slate-900 leading-none mb-2">Billing & Plan</h1>
                        <p className="text-slate-500 font-medium">Manage your subscription, credits, and view payment history.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Col: Current Status */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Summary Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Card className="rounded-[2rem] border-slate-200/60 shadow-sm overflow-hidden group">
                                <div className="p-8 pb-0">
                                    <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                                        <Zap className="w-6 h-6 fill-primary" />
                                    </div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Papers Remaining</p>
                                    <h3 className="text-5xl font-black text-slate-900 mb-2">{user.credits}</h3>
                                    <p className="text-sm font-bold text-slate-500 mb-8 flex items-center gap-1.5">
                                        High-Resolution PDF Prints <ArrowUpRight className="w-3.5 h-3.5" />
                                    </p>
                                </div>
                                <div className="bg-slate-50 border-t border-slate-100 p-6 flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Never Expires</span>
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                </div>
                            </Card>

                            <Card className="rounded-[2rem] border-slate-200/60 shadow-sm overflow-hidden group">
                                <div className="p-8 pb-0">
                                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                                        <Gem className="w-6 h-6 fill-indigo-500" />
                                    </div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Account Tier</p>
                                    <h3 className="text-4xl font-black text-slate-900 mb-2">
                                        {user.isPremium ? "Teacher Pro" : "Free Trial"}
                                    </h3>
                                    <p className="text-sm font-bold text-slate-500 mb-8 flex items-center gap-1.5">
                                        {user.isPremium ? "Premium Benefits Active" : "Trial Restrictions Search"}
                                    </p>
                                </div>
                                <div className="bg-slate-50 border-t border-slate-100 p-6 flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Status: {user.isPremium ? "PRO" : "TRIAL"}</span>
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                </div>
                            </Card>
                        </div>

                        {/* Topup Section */}
                        <div className="space-y-6">
                            <h2 className="text-2xl font-black font-display text-slate-900">Purchase Paper Packs</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {CREDIT_PLANS.filter(p => p.id !== 'free').map((plan) => (
                                    <Card key={plan.id} className="p-8 rounded-[2.5rem] border-slate-200 bg-white hover:border-primary/40 transition-all duration-300 group shadow-sm flex flex-col justify-between">
                                        <div className="mb-8">
                                            <div className="flex items-center justify-between mb-6">
                                                <h4 className="text-xl font-black font-display">{plan.name}</h4>
                                                <span className="bg-slate-50 text-slate-500 text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest border border-slate-100">
                                                    Best Value
                                                </span>
                                            </div>
                                            <div className="flex items-baseline gap-1 mb-8">
                                                <span className="text-5xl font-black text-slate-900">₹{plan.price}</span>
                                                <span className="text-slate-400 font-bold text-sm">/pack</span>
                                            </div>
                                            <ul className="space-y-4">
                                                {plan.features.slice(0, 3).map((f, i) => (
                                                    <li key={i} className="flex items-center gap-3 text-sm font-bold text-slate-600">
                                                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                                        {f}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                        <Button
                                            onClick={() => handleBuy(plan.id)}
                                            disabled={createOrder.isPending || verifyPayment.isPending}
                                            className="w-full h-14 rounded-2xl font-black text-xs uppercase tracking-widest gap-2 bg-slate-900 hover:bg-black shadow-xl"
                                        >
                                            {createOrder.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Get This Pack <ArrowRight className="w-4 h-4" /></>}
                                        </Button>
                                    </Card>
                                ))}
                            </div>
                        </div>

                        {/* Transaction History */}
                        <Card className="rounded-[2.5rem] border-slate-200/60 bg-white shadow-sm overflow-hidden">
                            <div className="p-8 flex items-center justify-between border-b border-slate-50">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center">
                                        <History className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-xl font-black font-display text-slate-900">Payment History</h3>
                                </div>
                                <Button variant="ghost" className="text-xs font-black uppercase text-slate-400 hover:text-primary">Download All</Button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-slate-50/50">
                                        <tr>
                                            <th className="px-8 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Transaction ID</th>
                                            <th className="px-8 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Date</th>
                                            <th className="px-8 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Amount</th>
                                            <th className="px-8 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {isLoadingPayments ? (
                                            <tr>
                                                <td colSpan={4} className="px-8 py-10 text-center">
                                                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" />
                                                </td>
                                            </tr>
                                        ) : !payments || payments.length === 0 ? (
                                            <tr>
                                                <td colSpan={4} className="px-8 py-12 text-center text-slate-400 font-medium italic">
                                                    No transactions found in this period.
                                                </td>
                                            </tr>
                                        ) : (
                                            payments.map((payment: any) => (
                                                <tr key={payment.id} className="hover:bg-slate-50/50 transition-colors">
                                                    <td className="px-8 py-5 text-sm font-bold text-slate-900 font-mono tracking-tighter truncate max-w-[150px]">{payment.orderId}</td>
                                                    <td className="px-8 py-5 text-sm font-bold text-slate-600">
                                                        {format(new Date(payment.createdAt), "MMM d, yyyy")}
                                                    </td>
                                                    <td className="px-8 py-5 text-sm font-black text-slate-900">₹{payment.amount}</td>
                                                    <td className="px-8 py-5">
                                                        <span className={cn(
                                                            "px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest",
                                                            payment.status === "completed" ? "bg-emerald-50 text-emerald-600 border border-emerald-100" :
                                                                payment.status === "pending" ? "bg-amber-50 text-amber-600 border border-amber-100" :
                                                                    "bg-red-50 text-red-600 border border-red-100"
                                                        )}>
                                                            {payment.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    </div>

                    {/* Right Col: Plan Comparison / Limits */}
                    <div className="space-y-8">
                        <Card className="p-8 rounded-[2.5rem] border-slate-900 bg-slate-900 text-white shadow-2xl relative overflow-hidden h-fit sticky top-24">
                            <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/20 rounded-full blur-[60px]" />

                            <h4 className="text-xl font-black font-display mb-6 pb-6 border-b border-white/10 flex items-center justify-between">
                                Your Limits
                                <span className="bg-primary text-slate-900 text-[10px] px-3 py-1.5 rounded-xl uppercase tracking-widest">
                                    {user.isPremium ? "Active" : "Trial"}
                                </span>
                            </h4>

                            <div className="space-y-8">
                                <LimitItem label="Max Sections" current={restriction.maxSections} total={8} unit="Sections" color="bg-primary" />
                                <LimitItem label="Questions / Paper" current={restriction.maxQuestions} total={100} unit="Questions" color="bg-primary" />
                                <div className="space-y-3">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Premium Privileges</p>
                                    <ul className="space-y-2.5">
                                        <BenefitItem active={restriction.allowOcr} label="Neural OCR Extraction" />
                                        <BenefitItem active={restriction.allowCustomLogo} label="Custom School Branding" />
                                        <BenefitItem active={restriction.allowWordDownload} label="Word (.docx) Exports" />
                                        <BenefitItem active={user.isPremium} label="Priority Support" />
                                    </ul>
                                </div>
                            </div>

                            {/* Upgrade CTA if Free */}
                            {!user.isPremium && (
                                <div className="mt-10 pt-8 border-t border-white/10 text-center">
                                    <CardDescription className="text-white/60 mb-6 font-bold leading-relaxed px-2">
                                        Unlock the full power of QuestionAI and remove all generation limits.
                                    </CardDescription>
                                    <Button
                                        onClick={() => handleBuy("pro")}
                                        disabled={createOrder.isPending || verifyPayment.isPending}
                                        className="w-full h-14 rounded-2xl bg-white text-slate-900 hover:bg-slate-100 font-black uppercase text-xs tracking-widest shadow-xl"
                                    >
                                        {createOrder.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Upgrade to Pro"}
                                    </Button>
                                </div>
                            )}
                        </Card>

                        {/* Security Badge */}
                        <div className="bg-slate-50 border border-slate-200/60 p-8 rounded-[2rem] text-center space-y-4">
                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                                <AlertCircle className="w-6 h-6 text-slate-400" />
                            </div>
                            <h5 className="font-display font-black text-slate-900 uppercase text-xs tracking-[0.2em]">Secure Payments</h5>
                            <p className="text-slate-500 text-[11px] font-bold leading-relaxed px-4">
                                Transactions are encrypted via Razorpay. We do not store your card or bank details.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}

function LimitItem({ label, current, total, unit, color }: any) {
    const percentage = (current / total) * 100;
    return (
        <div className="space-y-3">
            <div className="flex justify-between items-end">
                <p className="text-[10px] font-black uppercase tracking-widest text-white/40 leading-none">{label}</p>
                <p className="text-sm font-black text-white leading-none">{current} <span className="text-[10px] font-bold text-white/30 lowercase italic">{unit}</span></p>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1, ease: "circOut" }}
                    className={cn("h-full rounded-full shadow-[0_0_10px_rgba(252,196,37,0.3)]", color)}
                />
            </div>
        </div>
    );
}

function BenefitItem({ active, label }: { active: boolean, label: string }) {
    return (
        <li className={cn(
            "flex items-center gap-3 text-xs font-bold transition-opacity duration-500",
            active ? "text-white" : "text-white/20"
        )}>
            {active ?
                <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> :
                <AlertCircle className="w-3.5 h-3.5" />
            }
            {label}
        </li>
    );
}
