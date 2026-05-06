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
    BookOpen,
    CreditCard,
    Check
} from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "./ui/popover";

interface SidebarItemProps {
    href: string;
    icon: any;
    label: string;
    active: boolean;
    onClick?: () => void;
    collapsed?: boolean;
}

const SidebarItem = ({ href, icon: Icon, label, active, onClick, collapsed }: SidebarItemProps) => (
    <Link href={href} onClick={onClick}>
        <a
            className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative select-none",
                active
                    ? "bg-primary text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                collapsed && "justify-center"
            )}
            title={collapsed ? label : undefined}
        >
            <Icon className={cn("w-4 h-4 shrink-0", !active && "group-hover:scale-110 transition-transform duration-200")} />
            {!collapsed && <span className="font-semibold text-sm">{label}</span>}
            {!collapsed && active && (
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
    const [isNavCollapsed, setIsNavCollapsed] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const navItems = [
        { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
        { href: "/papers", icon: FileText, label: "My Papers" },
        { href: "/templates", icon: LayoutIcon, label: "Templates" },
        { href: "/batch-ocr", icon: Sparkles, label: "Batch OCR" },
        { href: "/create", icon: PlusCircle, label: "Create New" },
        { href: "/billing", icon: CreditCard, label: "Billing" },
    ];

    const [notifications, setNotifications] = useState<any[]>([]);
    const [readIds, setReadIds] = useState<string[]>(() => {
        try {
            const stored = localStorage.getItem("read_notifications");
            return stored ? JSON.parse(stored) : [];
        } catch {
            return [];
        }
    });

    const unreadCount = notifications.filter((n) => n.unread).length;

    const iconMap: Record<string, any> = {
        FileText: FileText,
        Zap: Zap,
        Sparkles: Sparkles,
        BookOpen: BookOpen,
    };

    const formatRelativeTime = (dateString: string) => {
        const now = new Date();
        const date = new Date(dateString);
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 1) return "Just now";
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        return `${diffDays}d ago`;
    };

    const markAllAsRead = () => {
        const allIds = notifications.map((n) => n.id);
        const updatedReadIds = Array.from(new Set([...readIds, ...allIds]));
        setReadIds(updatedReadIds);
        localStorage.setItem("read_notifications", JSON.stringify(updatedReadIds));
        setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    };

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const res = await fetch("/api/notifications");
                if (!res.ok) return;
                const data = await res.json();
                
                const mapped = data.map((n: any) => {
                    let bg = "bg-blue-50";
                    let color = n.color || "text-blue-500";
                    
                    if (n.icon === "Zap") {
                        bg = "bg-emerald-50";
                        color = "text-emerald-600";
                    } else if (n.icon === "Sparkles") {
                        bg = "bg-primary/5";
                        color = "text-primary";
                    } else if (n.icon === "BookOpen") {
                        bg = "bg-amber-50";
                        color = "text-amber-600";
                    }
                    
                    return {
                        ...n,
                        icon: iconMap[n.icon] || FileText,
                        bg,
                        color,
                        unread: !readIds.includes(n.id),
                        time: formatRelativeTime(n.time)
                    };
                });
                setNotifications(mapped);
            } catch (err) {
                console.error("Failed to fetch notifications:", err);
            }
        };

        fetchNotifications();
        const interval = setInterval(fetchNotifications, 15000); // Poll every 15 seconds for real-time
        return () => clearInterval(interval);
    }, [readIds]);

    if (!user) return null;

    return (
        <div className="h-screen bg-slate-50 flex overflow-hidden font-body relative">
            {/* Desktop Sidebar */}
            <aside
                className={cn(
                    "hidden lg:flex flex-col bg-white border-r border-slate-200 p-5 relative transition-all duration-300 flex-shrink-0",
                    isNavCollapsed ? "w-[72px]" : "w-64"
                )}
            >
                <div className="flex items-center justify-between mb-8 px-1">
                    {!isNavCollapsed && (
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-base shadow-sm">
                                Q
                            </div>
                            <div className="flex flex-col -space-y-0.5">
                                <span className="font-bold text-base tracking-tight text-slate-900">
                                    Question<span className="text-primary">AI</span>
                                </span>
                                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1">
                                    <Sparkles className="w-2.5 h-2.5 text-primary" /> Teacher Pro
                                </span>
                            </div>
                        </div>
                    )}
                    {isNavCollapsed && (
                        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-base shadow-sm mx-auto">
                            Q
                        </div>
                    )}
                    <button
                        onClick={() => setIsNavCollapsed(!isNavCollapsed)}
                        className="p-1.5 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-400 hover:text-slate-700 transition-colors"
                        title={isNavCollapsed ? "Expand" : "Collapse"}
                    >
                        {isNavCollapsed ? <ChevronRight className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                    </button>
                </div>

                <nav className="flex-1 space-y-1 overflow-y-auto">
                    {navItems.map((item) => (
                        <SidebarItem
                            key={item.href}
                            {...item}
                            active={location === item.href}
                            collapsed={isNavCollapsed}
                        />
                    ))}
                </nav>

                <div className="mt-auto pt-5 space-y-4">
                    {!isNavCollapsed && (
                        <div className="bg-slate-900 rounded-xl p-4 text-white relative overflow-hidden">
                            <div className="absolute -right-6 -top-6 w-20 h-20 bg-white/5 rounded-full blur-lg" />
                            <div className="relative z-10">
                                <div className="flex items-center gap-1.5 mb-1">
                                    <Zap className="w-3.5 h-3.5 text-emerald-400" />
                                    <span className="text-xs font-semibold text-slate-300">Papers Remaining</span>
                                </div>
                                <div className="text-2xl font-bold mb-1">{user.credits}</div>
                                <p className="text-xs text-slate-400 font-medium mb-3 flex items-center gap-1.5">
                                    {user.credits <= 1 ? (
                                        <>
                                            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse inline-block" />
                                            <span className="text-red-400 font-semibold">Running Low</span>
                                        </>
                                    ) : (
                                        "Top up anytime"
                                    )}
                                </p>
                                <Link href="/billing">
                                    <Button className="w-full bg-white text-slate-900 hover:bg-slate-100 font-semibold rounded-lg h-8 text-xs shadow-sm cursor-pointer">
                                        Get More
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    )}

                    <div className="border-t border-slate-100 pt-4 space-y-1">
                        <SidebarItem
                            href="/settings"
                            icon={Settings}
                            label="Settings"
                            active={location === "/settings"}
                            collapsed={isNavCollapsed}
                        />
                        <button
                            onClick={() => logout()}
                            className={cn(
                                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all group",
                                isNavCollapsed && "justify-center"
                            )}
                            title={isNavCollapsed ? "Sign Out" : undefined}
                        >
                            <LogOut className="w-4 h-4 shrink-0 group-hover:scale-110 transition-transform" />
                            {!isNavCollapsed && <span className="font-semibold text-sm">Sign Out</span>}
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
                {/* Header */}
                <header
                    className={cn(
                        "sticky top-0 z-40 w-full transition-all duration-200 px-6 py-3.5 flex items-center justify-between",
                        scrolled ? "bg-white border-b border-slate-200 shadow-sm" : "bg-transparent"
                    )}
                >
                    {/* Mobile brand */}
                    <div className="flex lg:hidden items-center gap-3">
                        <button
                            onClick={() => setIsMobileMenuOpen(true)}
                            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 shadow-sm"
                        >
                            <Menu className="w-5 h-5" />
                        </button>
                        <span className="font-bold text-xl text-slate-900">
                            Q<span className="text-primary">AI</span>
                        </span>
                    </div>

                    {/* Search */}
                    <div className="hidden md:flex flex-1 max-w-xs mx-6 relative group">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                        <input
                            type="text"
                            placeholder="Search papers, templates..."
                            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-slate-200 outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/10 transition-all text-sm font-medium placeholder:text-slate-400 text-slate-900"
                        />
                    </div>

                    <div className="flex items-center gap-2.5">
                        {/* ─── Notification Bell ─── */}
                        <Popover>
                            <PopoverTrigger asChild>
                                <button className="relative p-2 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm">
                                    <Bell className="w-4 h-4" />
                                    {unreadCount > 0 && (
                                        <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
                                    )}
                                </button>
                            </PopoverTrigger>

                            {/* ── Notification Dropdown ── */}
                            <PopoverContent
                                align="end"
                                sideOffset={8}
                                className="w-[340px] p-0 rounded-2xl border border-slate-200 shadow-2xl shadow-slate-200/60 overflow-hidden bg-white"
                            >
                                {/* Header */}
                                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-sm font-bold text-slate-900">Notifications</h3>
                                        {unreadCount > 0 && (
                                            <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-full bg-primary text-white text-[10px] font-bold leading-none min-w-[18px]">
                                                {unreadCount}
                                            </span>
                                        )}
                                    </div>
                                    <button
                                        onClick={markAllAsRead}
                                        disabled={unreadCount === 0}
                                        className={cn(
                                            "flex items-center gap-1 text-[11px] font-semibold transition-colors",
                                            unreadCount > 0
                                                ? "text-primary hover:text-primary/80 cursor-pointer"
                                                : "text-slate-300 cursor-not-allowed"
                                        )}
                                    >
                                        <Check className="w-3 h-3" />
                                        Mark all read
                                    </button>
                                </div>

                                {/* List */}
                                <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
                                    {notifications.length > 0 ? (
                                        notifications.map((n) => (
                                            <div
                                                key={n.id}
                                                className={cn(
                                                    "flex items-start gap-3 px-4 py-3.5 cursor-pointer transition-colors group",
                                                    n.unread
                                                        ? "bg-slate-50 hover:bg-slate-100"
                                                        : "bg-white hover:bg-slate-50"
                                                )}
                                            >
                                                {/* Unread stripe */}
                                                <div
                                                    className={cn(
                                                        "absolute left-0 top-0 bottom-0 w-0.5 rounded-r",
                                                        n.unread ? "bg-primary" : "bg-transparent"
                                                    )}
                                                    style={{ position: "absolute" }}
                                                />

                                                {/* Icon */}
                                                <div
                                                    className={cn(
                                                        "w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5",
                                                        n.bg,
                                                        n.color
                                                    )}
                                                >
                                                    <n.icon className="w-3.5 h-3.5" />
                                                </div>

                                                {/* Text */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between gap-2 mb-0.5">
                                                        <p className={cn(
                                                            "text-xs font-bold truncate",
                                                            n.unread ? "text-slate-900" : "text-slate-600"
                                                        )}>
                                                            {n.title}
                                                        </p>
                                                        <span className="text-[10px] text-slate-400 font-medium shrink-0">
                                                            {n.time}
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">
                                                        {n.desc}
                                                    </p>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="py-10 flex flex-col items-center gap-2">
                                            <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center">
                                                <Bell className="w-4 h-4 text-slate-400" />
                                            </div>
                                            <p className="text-xs text-slate-400 font-medium">All caught up!</p>
                                        </div>
                                    )}
                                </div>

                                {/* Footer */}
                                <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50">
                                    <button className="text-[11px] font-semibold text-slate-500 hover:text-primary transition-colors w-full text-center">
                                        View all notifications
                                    </button>
                                </div>
                            </PopoverContent>
                        </Popover>

                        {/* ─── Profile Dropdown ─── */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="flex items-center gap-2 py-1.5 pl-1.5 pr-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm group">
                                    {/* Avatar */}
                                    <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-sm group-hover:bg-primary group-hover:text-white transition-all duration-200 relative">
                                        <span>{user.username?.charAt(0).toUpperCase() || "T"}</span>
                                        {user.isPremium && (
                                            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full" />
                                        )}
                                    </div>
                                    {/* Name */}
                                    <div className="hidden sm:flex flex-col items-start leading-none gap-0.5">
                                        <span className="text-[12px] font-bold text-slate-900">
                                            {user.firstName || "Teacher"}
                                        </span>
                                        <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">
                                            {user.isPremium ? "Pro" : "Free"}
                                        </span>
                                    </div>
                                </button>
                            </DropdownMenuTrigger>

                            {/* ── Profile Menu ── */}
                            <DropdownMenuContent
                                align="end"
                                sideOffset={8}
                                className="w-64 rounded-2xl p-1.5 border border-slate-200 shadow-2xl shadow-slate-200/60 bg-white"
                            >
                                {/* User card */}
                                <div className="px-3 py-3 mb-1 rounded-xl bg-slate-50 border border-slate-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-base">
                                            {user.username?.charAt(0).toUpperCase() || "T"}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-bold text-slate-900 truncate leading-tight">
                                                {user.username}
                                            </p>
                                            <p className="text-[11px] text-slate-400 font-medium truncate mt-0.5">
                                                {user.email || "teacher@school.edu"}
                                            </p>
                                        </div>
                                    </div>
                                    {user.isPremium && (
                                        <div className="mt-2.5 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-100">
                                            <Sparkles className="w-3 h-3 text-emerald-500 fill-emerald-500 shrink-0" />
                                            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
                                                Institutional Pro
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <DropdownMenuSeparator className="bg-slate-100 my-1" />

                                {/* Menu items */}
                                <Link href="/settings">
                                    <DropdownMenuItem className="rounded-xl cursor-pointer px-3 py-2.5 flex items-center gap-3 text-slate-700 hover:text-slate-900 hover:bg-slate-100 focus:bg-slate-100 focus:text-slate-900 transition-colors outline-none">
                                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                                            <User className="w-3.5 h-3.5" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-900">Profile</p>
                                            <p className="text-[10px] text-slate-400 font-medium">Update personal info</p>
                                        </div>
                                    </DropdownMenuItem>
                                </Link>

                                <Link href="/billing">
                                    <DropdownMenuItem className="rounded-xl cursor-pointer px-3 py-2.5 flex items-center gap-3 text-slate-700 hover:text-slate-900 hover:bg-slate-100 focus:bg-slate-100 focus:text-slate-900 transition-colors outline-none mt-0.5">
                                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                                            <CreditCard className="w-3.5 h-3.5" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-900">Subscription</p>
                                            <p className="text-[10px] text-slate-400 font-medium">Manage your plan</p>
                                        </div>
                                    </DropdownMenuItem>
                                </Link>

                                <Link href="/settings">
                                    <DropdownMenuItem className="rounded-xl cursor-pointer px-3 py-2.5 flex items-center gap-3 text-slate-700 hover:text-slate-900 hover:bg-slate-100 focus:bg-slate-100 focus:text-slate-900 transition-colors outline-none mt-0.5">
                                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                                            <Settings className="w-3.5 h-3.5" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-900">Settings</p>
                                            <p className="text-[10px] text-slate-400 font-medium">App preferences</p>
                                        </div>
                                    </DropdownMenuItem>
                                </Link>

                                <DropdownMenuSeparator className="bg-slate-100 my-1" />

                                <DropdownMenuItem
                                    onClick={() => logout()}
                                    className="rounded-xl cursor-pointer px-3 py-2.5 flex items-center gap-3 text-red-600 hover:text-red-700 hover:bg-red-50 focus:bg-red-50 focus:text-red-700 transition-colors outline-none mt-0.5"
                                >
                                    <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-400 shrink-0">
                                        <LogOut className="w-3.5 h-3.5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold">Sign Out</p>
                                        <p className="text-[10px] text-red-400 font-medium">End session safely</p>
                                    </div>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 p-6 md:p-8 lg:p-10 max-w-7xl mx-auto w-full">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35 }}
                    >
                        {children}
                    </motion.div>
                </main>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="fixed inset-0 bg-slate-900/50 z-[60] lg:hidden backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ x: "-100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "-100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="fixed inset-y-0 left-0 w-64 bg-white z-[101] lg:hidden p-5 flex flex-col shadow-2xl"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white font-bold text-lg">
                                        Q
                                    </div>
                                    <span className="font-bold text-lg tracking-tight text-slate-900">
                                        Question<span className="text-primary">AI</span>
                                    </span>
                                </div>
                                <button
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <nav className="flex-1 space-y-1">
                                {navItems.map((item) => (
                                    <SidebarItem
                                        key={item.href}
                                        {...item}
                                        active={location === item.href}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    />
                                ))}
                            </nav>

                            <div className="mt-auto border-t border-slate-100 pt-4">
                                <button
                                    onClick={() => logout()}
                                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                                >
                                    <LogOut className="w-4 h-4" />
                                    <span className="font-semibold text-sm">Sign Out</span>
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}