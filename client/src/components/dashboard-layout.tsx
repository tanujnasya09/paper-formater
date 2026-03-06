import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
    LayoutDashboard,
    FileText,
    PlusCircle,
    Layout as LayoutIcon,
    Settings,
    LogOut,
    Menu,
    X,
    User,
    Zap,
    ChevronRight,
    Search,
    Bell,
    Sparkles,
    CreditCard
} from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "./ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "./ui/dropdown-menu";

interface SidebarItemProps {
    href: string;
    icon: any;
    label: string;
    active: boolean;
    onClick?: () => void;
}

const SidebarItem = ({ href, icon: Icon, label, active, onClick }: SidebarItemProps) => (
    <Link href={href} onClick={onClick}>
        <a
            className={`
        flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 group relative
        ${active
                    ? 'bg-primary text-white shadow-lg shadow-primary/25'
                    : 'text-muted-foreground hover:bg-primary/10 hover:text-primary'}
      `}
        >
            <Icon className={`w-5 h-5 ${active ? 'animate-pulse' : 'group-hover:scale-110 transition-transform duration-300'}`} />
            <span className="font-bold text-sm tracking-tight">{label}</span>
            {active && (
                <motion.div
                    layoutId="sidebar-active-indicator"
                    className="absolute right-2 w-1.5 h-1.5 rounded-full bg-white/40"
                />
            )}
        </a>
    </Link>
);

export function DashboardLayout({ children }: { children: React.ReactNode }) {
    const { user, logout } = useAuth();
    const [location] = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navItems = [
        { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
        { href: "/papers", icon: FileText, label: "My Papers" },
        { href: "/templates", icon: LayoutIcon, label: "Templates" },
        { href: "/batch-ocr", icon: Sparkles, label: "Batch OCR" },
        { href: "/create", icon: PlusCircle, label: "Create New" },
        { href: "/billing", icon: CreditCard, label: "Billing" },
    ];

    if (!user) return null;

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex overflow-hidden font-body">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:flex w-72 flex-col bg-white border-r border-slate-200/60 p-6 relative">
                <div className="flex items-center gap-3 mb-10 px-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-black text-xl shadow-lg shadow-primary/20">
                        Q
                    </div>
                    <div className="flex flex-col -space-y-1">
                        <span className="font-display font-black text-xl tracking-tighter">Question<span className="text-primary">AI</span></span>
                        <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest opacity-60 flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5 text-primary" /> Teacher Pro
                        </span>
                    </div>
                </div>

                <nav className="flex-1 space-y-2">
                    {navItems.map((item) => (
                        <SidebarItem
                            key={item.href}
                            {...item}
                            active={location === item.href}
                        />
                    ))}
                </nav>

                <div className="mt-auto pt-6 space-y-4">
                    <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-5 text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/20 rounded-full blur-2xl group-hover:bg-primary/40 transition-colors" />
                        <div className="relative z-10">
                            <div className="flex items-center gap-2 mb-3">
                                <Zap className="w-4 h-4 text-primary fill-primary" />
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Papers Remaining</span>
                            </div>
                            <div className="text-2xl font-black mb-1">{user.credits}</div>
                            <p className="text-[10px] text-white/50 font-medium mb-4 uppercase tracking-wider flex items-center gap-2">
                                {user.credits <= 1 ? (
                                    <>
                                        <div className="w-2 h-2 rounded-full bg-red-400 animate-ping" />
                                        <span className="text-red-400 font-bold tracking-[0.2em]">Running Low</span>
                                    </>
                                ) : "Top up anytime"}
                            </p>
                            <Link href="/billing">
                                <Button className="w-full bg-white text-slate-900 hover:bg-slate-200 font-bold rounded-xl h-9 text-xs cursor-pointer">
                                    Get More
                                </Button>
                            </Link>
                        </div>
                    </div>

                    <div className="border-t border-slate-100 pt-6">
                        <SidebarItem
                            href="/settings"
                            icon={Settings}
                            label="Settings"
                            active={location === "/settings"}
                        />
                        <button
                            onClick={() => logout()}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-red-500 hover:bg-red-50 transition-colors mt-2"
                        >
                            <LogOut className="w-5 h-5" />
                            <span className="font-bold text-sm tracking-tight">Logout</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
                {/* Header */}
                <header className={`sticky top-0 z-40 w-full transition-all duration-300 px-6 py-4 flex items-center justify-between ${scrolled ? 'bg-white/80 backdrop-blur-md border-b border-slate-200/60 shadow-sm' : 'bg-transparent'}`}>
                    <div className="flex lg:hidden items-center gap-3">
                        <button
                            onClick={() => setIsMobileMenuOpen(true)}
                            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 lg:hidden shadow-sm"
                        >
                            <Menu className="w-5 h-5" />
                        </button>
                        <span className="font-display font-black text-xl tracking-tighter">Q<span className="text-primary">AI</span></span>
                    </div>

                    <div className="hidden md:flex flex-1 max-w-md mx-8 relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                        <input
                            type="text"
                            placeholder="Search papers, templates..."
                            className="w-full h-11 pl-11 pr-4 rounded-2xl bg-white border border-slate-200/60 outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all text-sm font-medium"
                        />
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="relative p-2.5 rounded-2xl bg-white border border-slate-200/60 text-slate-500 hover:text-primary hover:border-primary/30 transition-all shadow-sm">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-primary ring-2 ring-white" />
                        </button>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="flex items-center gap-3 p-1.5 pr-4 rounded-2xl bg-white border border-slate-200/60 hover:border-primary/30 transition-all shadow-sm group">
                                    <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">
                                        <User className="w-5 h-5" />
                                    </div>
                                    <div className="text-left hidden sm:block">
                                        <p className="text-xs font-black text-slate-900 leading-none mb-1">{user.firstName || 'Teacher'}</p>
                                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider leading-none">
                                            {user.isPremium ? 'Premium Plan' : 'Free Plan'}
                                        </p>
                                    </div>
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 border-slate-200/60 shadow-2xl">
                                <DropdownMenuLabel className="font-display font-bold text-slate-900 px-3 py-2">My Account</DropdownMenuLabel>
                                <DropdownMenuSeparator className="bg-slate-100" />
                                <Link href="/settings">
                                    <DropdownMenuItem className="rounded-xl cursor-pointer py-2.5 px-3 focus:bg-primary/5 focus:text-primary gap-3">
                                        <User className="w-4 h-4" />
                                        <span className="font-bold text-sm">Profile Details</span>
                                    </DropdownMenuItem>
                                </Link>
                                <Link href="/settings">
                                    <DropdownMenuItem className="rounded-xl cursor-pointer py-2.5 px-3 focus:bg-primary/5 focus:text-primary gap-3">
                                        <CreditCard className="w-4 h-4" />
                                        <span className="font-bold text-sm">Subscription</span>
                                    </DropdownMenuItem>
                                </Link>
                                <DropdownMenuSeparator className="bg-slate-100" />
                                <DropdownMenuItem
                                    className="rounded-xl cursor-pointer py-2.5 px-3 focus:bg-red-50 focus:text-red-500 gap-3 text-red-500"
                                    onClick={() => logout()}
                                >
                                    <LogOut className="w-4 h-4" />
                                    <span className="font-bold text-sm">Sign Out</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </header>

                {/* Content */}
                <main className="flex-1 p-6 md:p-8 lg:p-10 max-w-7xl mx-auto w-full">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                    >
                        {children}
                    </motion.div>
                </main>
            </div>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] lg:hidden"
                        />
                        <motion.div
                            initial={{ x: "-100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "-100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="fixed inset-y-0 left-0 w-72 bg-white z-[101] lg:hidden p-6 flex flex-col shadow-2xl"
                        >
                            <div className="flex items-center justify-between mb-10">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-black text-xl">
                                        Q
                                    </div>
                                    <span className="font-display font-black text-xl tracking-tighter">QuestionAI</span>
                                </div>
                                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 rounded-xl hover:bg-slate-100">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <nav className="flex-1 space-y-2">
                                {navItems.map((item) => (
                                    <SidebarItem
                                        key={item.href}
                                        {...item}
                                        active={location === item.href}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    />
                                ))}
                            </nav>

                            <div className="mt-auto border-t border-slate-100 pt-6">
                                <button
                                    onClick={() => logout()}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-red-500 hover:bg-red-50 transition-colors"
                                >
                                    <LogOut className="w-5 h-5" />
                                    <span className="font-bold text-sm tracking-tight">Logout</span>
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
