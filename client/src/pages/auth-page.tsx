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

                <Link href="/" className="relative z-10 flex items-center gap-3 group self-start">
                    <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-xl shadow-sm">
                        Q
                    </div>
                    <span className="text-2xl font-bold text-white tracking-tight">Question<span className="text-primary">AI</span></span>
                </Link>

                <div className="relative z-10 max-w-xl space-y-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="space-y-6"
                    >
                        <motion.div
                            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold uppercase tracking-wider text-primary backdrop-blur-md"
                        >
                            <Sparkles className="w-3 h-3 text-primary" />
                            Authenticated Access
                        </motion.div>
                        <h1 className="text-5xl lg:text-7xl font-bold text-white leading-[1.1] tracking-tight">
                            Empowering <br />
                            the <span className="text-primary">Best.</span>
                        </h1>
                        <p className="text-lg text-slate-400 leading-relaxed font-normal max-w-md">
                            Join 10,000+ educators redefining classroom productivity across India.
                        </p>
                    </motion.div>

                    <div className="space-y-6 pt-2">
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

                <div className="relative z-10 flex items-center gap-6 text-slate-500 text-[10px] font-semibold uppercase tracking-wider">
                    <span>&copy; {new Date().getFullYear()} QuestionAI</span>
                    <span className="w-1 h-1 bg-slate-800 rounded-full" />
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
                    <div className="space-y-1 text-center md:text-left">
                        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Access Dashboard</h2>
                        <p className="text-slate-500 text-sm font-medium">Elevate your classroom productivity today.</p>
                    </div>

                    <Tabs defaultValue="login" className="w-full">
                        <TabsList className="grid w-full grid-cols-2 mb-6 p-1 bg-slate-100 rounded-lg border border-slate-200">
                            <TabsTrigger value="login" className="rounded-md py-2 text-xs font-semibold uppercase tracking-wider data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm transition-all">Login</TabsTrigger>
                            <TabsTrigger value="register" className="rounded-md py-2 text-xs font-semibold uppercase tracking-wider data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm transition-all"> Sign Up</TabsTrigger>
                        </TabsList>

                        <TabsContent value="login" className="space-y-6 animate-in">
                            <Form {...loginForm}>
                                <form onSubmit={loginForm.handleSubmit((data) => loginMutation.mutate(data))} className="space-y-4">
                                    <FormField
                                        control={loginForm.control}
                                        name="username"
                                        render={({ field }) => (
                                            <FormItem className="space-y-1">
                                                <FormLabel className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Username</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Enter your username" {...field} className="rounded-lg h-11 border-slate-200 focus:ring-primary/10 hover:border-slate-300 transition-all text-sm font-medium" />
                                                </FormControl>
                                                <FormMessage className="text-[10px]" />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={loginForm.control}
                                        name="password"
                                        render={({ field }) => (
                                            <FormItem className="space-y-1">
                                                <div className="flex justify-between items-center">
                                                    <FormLabel className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Password</FormLabel>
                                                    <button type="button" className="text-[10px] text-primary font-bold hover:underline">Forgot?</button>
                                                </div>
                                                <FormControl>
                                                    <div className="relative group">
                                                        <Input
                                                            placeholder="Enter your password"
                                                            type={showLoginPassword ? "text" : "password"}
                                                            {...field}
                                                            className="rounded-lg h-11 border-slate-200 focus:ring-primary/10 pr-10 transition-all hover:border-slate-300"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowLoginPassword(!showLoginPassword)}
                                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                                                        >
                                                            {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                        </button>
                                                    </div>
                                                </FormControl>
                                                <FormMessage className="text-[10px]" />
                                            </FormItem>
                                        )}
                                    />
                                    <Button
                                        type="submit"
                                        className="w-full h-11 rounded-lg text-sm font-semibold shadow-sm bg-slate-900 text-white hover:bg-slate-800 transition-all mt-2"
                                        disabled={loginMutation.isPending}
                                    >
                                        {loginMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                                        Sign in to Dashboard
                                    </Button>
                                </form>
                            </Form>
                        </TabsContent>

                        <TabsContent value="register" className="space-y-6 animate-in">
                            <Form {...registerForm}>
                                <form onSubmit={registerForm.handleSubmit((data) => registerMutation.mutate(data))} className="space-y-3">
                                    <div className="grid grid-cols-2 gap-3">
                                        <FormField
                                            control={registerForm.control}
                                            name="firstName"
                                            render={({ field }) => (
                                                <FormItem className="space-y-1">
                                                    <FormLabel className="text-[10px] font-bold uppercase tracking-wider text-slate-500">First Name</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="John" {...field} className="rounded-lg h-10 border-slate-200 text-sm" />
                                                    </FormControl>
                                                    <FormMessage className="text-[10px]" />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={registerForm.control}
                                            name="lastName"
                                            render={({ field }) => (
                                                <FormItem className="space-y-1">
                                                    <FormLabel className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Last Name</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="Doe" {...field} className="rounded-lg h-10 border-slate-200 text-sm" />
                                                    </FormControl>
                                                    <FormMessage className="text-[10px]" />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <FormField
                                        control={registerForm.control}
                                        name="username"
                                        render={({ field }) => (
                                            <FormItem className="space-y-1">
                                                <FormLabel className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Username</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="pick_a_unique_id" {...field} className="rounded-lg h-10 border-slate-200 text-sm" />
                                                </FormControl>
                                                <FormMessage className="text-[10px]" />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={registerForm.control}
                                        name="email"
                                        render={({ field }) => (
                                            <FormItem className="space-y-1">
                                                <FormLabel className="text-[10px] font-bold uppercase tracking-wider text-slate-500">School Email</FormLabel>
                                                <FormControl>
                                                    <Input type="email" placeholder="name@school.com" {...field} className="rounded-lg h-10 border-slate-200 text-sm" />
                                                </FormControl>
                                                <FormMessage className="text-[10px]" />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={registerForm.control}
                                        name="password"
                                        render={({ field }) => (
                                            <FormItem className="space-y-1">
                                                <FormLabel className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Password</FormLabel>
                                                <FormControl>
                                                    <div className="relative group">
                                                        <Input
                                                            type={showRegisterPassword ? "text" : "password"}
                                                            {...field}
                                                            className="rounded-lg h-10 border-slate-200 focus:ring-primary/10 pr-10 transition-all hover:border-slate-300 text-sm"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                                                        >
                                                            {showRegisterPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                        </button>
                                                    </div>
                                                </FormControl>
                                                <FormMessage className="text-[10px]" />
                                            </FormItem>
                                        )}
                                    />
                                    <Button
                                        type="submit"
                                        className="w-full h-11 rounded-lg text-sm font-semibold shadow-sm bg-slate-900 text-white hover:bg-slate-800 transition-all mt-4"
                                        disabled={registerMutation.isPending}
                                    >
                                        {registerMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                                        Create Free Account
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
            className="flex items-start gap-4 group"
        >
            <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300 shadow-inner">
                <Icon className="w-5 h-5" />
            </div>
            <div className="space-y-1">
                <h4 className="font-bold text-slate-100 text-lg">{title}</h4>
                <p className="text-sm text-slate-500 font-normal leading-relaxed">{desc}</p>
            </div>
        </motion.div>
    );
}
