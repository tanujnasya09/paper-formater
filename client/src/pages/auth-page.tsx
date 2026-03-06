import React, { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema, type InsertUser } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { motion } from "framer-motion";
import { Sparkles, School, FileText, ChevronRight, Loader2, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AuthPage() {
    const { user, loginMutation, registerMutation } = useAuth();
    const [, setLocation] = useLocation();
    const [showLoginPassword, setShowLoginPassword] = useState(false);
    const [showRegisterPassword, setShowRegisterPassword] = useState(false);

    useEffect(() => {
        if (user) {
            setLocation("/dashboard");
        }
    }, [user, setLocation]);

    const loginForm = useForm<Pick<InsertUser, "username" | "password">>({
        defaultValues: { username: "", password: "" }
    });

    const registerForm = useForm<InsertUser>({
        resolver: zodResolver(insertUserSchema),
        defaultValues: {
            username: "",
            password: "",
            email: "",
            firstName: "",
            lastName: ""
        }
    });

    return (
        <div className="min-h-screen bg-white flex flex-col md:flex-row relative overflow-hidden font-body">
            <div className="bg-noise" />

            {/* Left Side: Branding & Visuals (Hidden on Mobile) */}
            <div className="hidden md:flex flex-1 relative flex-col justify-between p-12 lg:p-20 overflow-hidden bg-[#0D0E10]">
                {/* Background Mesh */}
                <div className="absolute inset-0 bg-mesh opacity-40 pointer-events-none" />
                <div className="absolute inset-0 bg-grid opacity-[0.05] invert" />

                <Link href="/" className="relative z-10 flex items-center gap-4 group self-start">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary via-primary to-accent flex items-center justify-center text-white font-black font-display text-2xl shadow-2xl group-hover:rotate-6 transition-all duration-500">
                        Q
                    </div>
                    <span className="text-3xl font-display font-black text-white tracking-tighter">Question<span className="text-primary text-2xl">AI</span></span>
                </Link>

                <div className="relative z-10 max-w-xl space-y-12">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                        className="space-y-6"
                    >
                        <motion.div
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-[0.3em] text-primary backdrop-blur-md"
                        >
                            <Sparkles className="w-3 h-3 fill-primary" />
                            Authenticated Access
                        </motion.div>
                        <h1 className="text-6xl lg:text-8xl font-display font-black text-white leading-[1] tracking-[-0.04em]">
                            Empowering <br />
                            the <span className="text-primary italic">Best.</span>
                        </h1>
                        <p className="text-xl text-white/50 leading-relaxed font-medium max-w-md">
                            Join 10,000+ elite educators redefining classroom productivity across India.
                        </p>
                    </motion.div>

                    <div className="space-y-8 pt-4">
                        <FeatureItem
                            icon={School}
                            title="Board Compliance"
                            desc="Surgical alignment with CBSE, ICSE, and State patterns."
                        />
                        <FeatureItem
                            icon={Sparkles}
                            title="Neural Scanning"
                            desc="Unmatched precision for handwritten manuscripts."
                        />
                    </div>
                </div>

                <div className="relative z-10 flex items-center gap-6 text-white/20 text-[10px] font-black uppercase tracking-[0.2em]">
                    <span>&copy; {new Date().getFullYear()} QuestionAI</span>
                    <span className="w-1 h-1 bg-white/10 rounded-full" />
                    <span className="hover:text-primary transition-colors cursor-pointer">Security Protocol</span>
                </div>
            </div>

            {/* Right Side: Auth Forms */}
            <div className="flex-1 flex flex-col justify-center items-center p-6 md:p-12 lg:p-24 relative">
                {/* Mobile Header */}
                <div className="md:hidden absolute top-8 left-8 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold tracking-tighter">Q</div>
                    <span className="font-display font-bold text-xl">QuestionAI</span>
                </div>

                <Link href="/" className="hidden md:flex absolute top-12 right-12 items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group">
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    <span className="text-sm font-semibold tracking-wide uppercase">Back to Home</span>
                </Link>

                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-[420px] space-y-8"
                >
                    <div className="space-y-2 text-center md:text-left">
                        <h2 className="text-3xl font-display font-extrabold tracking-tight">Access Dashboard</h2>
                        <p className="text-muted-foreground font-medium">Elevate your classroom productivity today.</p>
                    </div>

                    <Tabs defaultValue="login" className="w-full">
                        <TabsList className="grid w-full grid-cols-2 mb-8 p-1.5 bg-muted/30 rounded-2xl border border-border/40 backdrop-blur-sm">
                            <TabsTrigger value="login" className="rounded-xl py-3 font-black text-xs uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-lg transition-all">Login</TabsTrigger>
                            <TabsTrigger value="register" className="rounded-xl py-3 font-black text-xs uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-lg transition-all"> Sign Up</TabsTrigger>
                        </TabsList>

                        <TabsContent value="login" className="space-y-6 animate-in">
                            <Form {...loginForm}>
                                <form onSubmit={loginForm.handleSubmit((data) => loginMutation.mutate(data))} className="space-y-5">
                                    <FormField
                                        control={loginForm.control}
                                        name="username"
                                        render={({ field }) => (
                                            <FormItem className="space-y-1.5">
                                                <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80">Username</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Enter Your username" {...field} className="rounded-xl h-12 border-muted/60 focus:ring-primary/20 hover:border-primary/30 transition-all font-semibold" />
                                                </FormControl>
                                                <FormMessage className="text-[11px] font-black uppercase tracking-tight" />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={loginForm.control}
                                        name="password"
                                        render={({ field }) => (
                                            <FormItem className="space-y-1.5">
                                                <div className="flex justify-between items-center">
                                                    <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80">Password</FormLabel>
                                                    <button type="button" className="text-xs text-primary font-bold hover:underline">Forgot?</button>
                                                </div>
                                                <FormControl>
                                                    <div className="relative group">
                                                        <Input
                                                            placeholder="Enter Your password"
                                                            type={showLoginPassword ? "text" : "password"}
                                                            {...field}
                                                            className="rounded-xl h-12 border-muted/60 focus:ring-primary/20 pr-10 transition-all group-focus-within:border-primary/50 group-hover:border-primary/30"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowLoginPassword(!showLoginPassword)}
                                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                                                        >
                                                            {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                        </button>
                                                    </div>
                                                </FormControl>
                                                <FormMessage className="text-[11px] font-medium" />
                                            </FormItem>
                                        )}
                                    />
                                    <Button
                                        type="submit"
                                        className="w-full h-12 rounded-xl text-md font-bold shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-[0.98] transition-all"
                                        disabled={loginMutation.isPending}
                                    >
                                        {loginMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign in to Dashboard"}
                                    </Button>
                                </form>
                            </Form>
                        </TabsContent>

                        <TabsContent value="register" className="space-y-6 animate-in">
                            <Form {...registerForm}>
                                <form onSubmit={registerForm.handleSubmit((data) => registerMutation.mutate(data))} className="space-y-4">
                                    <div className="grid grid-cols-2 gap-3">
                                        <FormField
                                            control={registerForm.control}
                                            name="firstName"
                                            render={({ field }) => (
                                                <FormItem className="space-y-1.5">
                                                    <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80">First Name</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="John" {...field} className="rounded-xl h-11 border-muted/60" />
                                                    </FormControl>
                                                    <FormMessage className="text-[11px]" />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={registerForm.control}
                                            name="lastName"
                                            render={({ field }) => (
                                                <FormItem className="space-y-1.5">
                                                    <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80">Last Name</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="Doe" {...field} className="rounded-xl h-11 border-muted/60" />
                                                    </FormControl>
                                                    <FormMessage className="text-[11px]" />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <FormField
                                        control={registerForm.control}
                                        name="username"
                                        render={({ field }) => (
                                            <FormItem className="space-y-1.5">
                                                <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80">Username</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="pick_a_unique_id" {...field} className="rounded-xl h-11 border-muted/60" />
                                                </FormControl>
                                                <FormMessage className="text-[11px]" />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={registerForm.control}
                                        name="email"
                                        render={({ field }) => (
                                            <FormItem className="space-y-1.5">
                                                <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80">School Email</FormLabel>
                                                <FormControl>
                                                    <Input type="email" placeholder="name@school.com" {...field} className="rounded-xl h-11 border-muted/60" />
                                                </FormControl>
                                                <FormMessage className="text-[11px]" />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={registerForm.control}
                                        name="password"
                                        render={({ field }) => (
                                            <FormItem className="space-y-1.5">
                                                <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80">Password</FormLabel>
                                                <FormControl>
                                                    <div className="relative group">
                                                        <Input
                                                            type={showRegisterPassword ? "text" : "password"}
                                                            {...field}
                                                            className="rounded-xl h-11 border-muted/60 focus:ring-primary/20 pr-10 transition-all group-focus-within:border-primary/50 group-hover:border-primary/30"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                                                        >
                                                            {showRegisterPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                        </button>
                                                    </div>
                                                </FormControl>
                                                <FormMessage className="text-[11px] font-medium" />
                                            </FormItem>
                                        )}
                                    />
                                    <Button
                                        type="submit"
                                        className="w-full h-12 rounded-xl text-md font-bold shadow-lg shadow-primary/20 mt-2 active:scale-[0.98] transition-all"
                                        disabled={registerMutation.isPending}
                                    >
                                        {registerMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Free Account"}
                                    </Button>
                                </form>
                            </Form>
                        </TabsContent>
                    </Tabs>

                    <p className="text-center text-xs text-muted-foreground font-medium px-4">
                        By signing up, you agree to our <span className="text-primary hover:underline cursor-pointer">Terms of Service</span> and <span className="text-primary hover:underline cursor-pointer">Privacy Policy</span>.
                    </p>
                </motion.div>
            </div>
        </div>
    );
}

function FeatureItem({ icon: Icon, title, desc }: any) {
    return (
        <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-start gap-5 group"
        >
            <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-300 shadow-inner">
                <Icon className="w-6 h-6" />
            </div>
            <div className="space-y-1">
                <h4 className="font-display font-bold text-slate-100 text-lg">{title}</h4>
                <p className="text-sm text-slate-400 font-medium leading-relaxed">{desc}</p>
            </div>
        </motion.div>
    );
}
