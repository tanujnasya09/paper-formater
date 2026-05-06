import { useAuth } from "@/hooks/use-auth";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
    User,
    Bell,
    Lock,
    Shield,
    Smartphone,
    Globe,
    CreditCard,
    Zap,
    ChevronRight,
    Sparkles,
    Loader2
} from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

export default function SettingsPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [isUpdating, setIsUpdating] = useState(false);

    if (!user) return null;

    const handleUpdateProfile = () => {
        setIsUpdating(true);
        setTimeout(() => {
            setIsUpdating(false);
            toast({
                title: "Profile Updated",
                description: "Your personal information has been successfully saved.",
            });
        }, 1200);
    };

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-10 pb-20 max-w-6xl mx-auto py-6">
                {/* Header */}
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 leading-none">Account Settings</h1>
                    <p className="text-slate-500 font-normal text-base">Manage your personal preferences and institutional configurations.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Navigation Sidebar (Local) */}
                    <div className="lg:col-span-4 space-y-6">
                        <Card className="p-2 border-slate-200 bg-white rounded-xl shadow-sm overflow-hidden">
                            <nav className="flex flex-col gap-1">
                                <SettingsNavButton icon={User} label="Profile Information" active />
                                <SettingsNavButton icon={Bell} label="Notifications" />
                                <SettingsNavButton icon={Lock} label="Security & Password" />
                                <SettingsNavButton icon={CreditCard} label="Billing & Plan" />
                                <SettingsNavButton icon={Globe} label="Display & Language" />
                            </nav>
                        </Card>

                        {/* Pro Badge */}
                        <Card className="p-8 bg-slate-900 rounded-xl text-white shadow-xl relative overflow-hidden group">
                            <div className="absolute inset-0 bg-grid opacity-[0.03] invert" />
                            <Sparkles className="absolute -right-4 -top-4 w-24 h-24 text-white/10 group-hover:scale-110 transition-transform duration-1000" />
                            <div className="relative z-10">
                                <div className="inline-flex items-center gap-2 px-2 py-1 rounded-md bg-primary/20 text-[10px] font-bold uppercase tracking-widest mb-6 border border-primary/20 text-primary">
                                    <Zap className="w-3 h-3 fill-current" /> Active Subscription
                                </div>
                                <h3 className="text-xl font-bold mb-1 tracking-tight">Institutional Pro</h3>
                                <p className="text-sm font-normal text-slate-400 mb-8 leading-relaxed">Unlock advanced neural OCR, bulk exports, and institutional branding tools.</p>
                                <Button className="w-full bg-white text-slate-900 hover:bg-slate-50 font-bold rounded-lg h-11 shadow-sm">
                                    Manage Plan
                                </Button>
                            </div>
                        </Card>
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-8 space-y-8">
                        {/* Profile Section */}
                        <Card className="border-slate-200 bg-white rounded-xl shadow-sm overflow-hidden">
                            <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                                <div className="space-y-1">
                                    <h3 className="text-xl font-bold text-slate-900 tracking-tight">Personal Information</h3>
                                    <p className="text-slate-500 text-sm font-normal leading-relaxed">Information used across your generated papers and certificates.</p>
                                </div>
                                <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100">
                                    <User className="w-6 h-6 text-slate-400" />
                                </div>
                            </div>
                            <div className="p-8 space-y-8">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">First Name</Label>
                                        <Input defaultValue={user.firstName || ""} placeholder="Enter first name" className="h-11 border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white transition-all" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Last Name</Label>
                                        <Input defaultValue={user.lastName || ""} placeholder="Enter last name" className="h-11 border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white transition-all" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Professional Email</Label>
                                    <Input defaultValue={user.email || ""} disabled className="h-11 border-slate-200 rounded-lg bg-slate-100/50 opacity-60 font-medium" />
                                    <p className="text-[10px] text-slate-400 font-medium ml-1">Email is managed by your institution. Contact IT for changes.</p>
                                </div>

                                <div className="pt-4 flex justify-end">
                                    <Button 
                                        className="h-11 px-8 rounded-lg font-bold shadow-sm transition-all"
                                        onClick={handleUpdateProfile}
                                        disabled={isUpdating}
                                    >
                                        {isUpdating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                                        {isUpdating ? "Saving..." : "Save Changes"}
                                    </Button>
                                </div>
                            </div>
                        </Card>

                        {/* Notifications Section */}
                        <Card className="border-slate-200 bg-white rounded-xl shadow-sm overflow-hidden">
                            <div className="p-8 border-b border-slate-50">
                                <h3 className="text-xl font-bold text-slate-900 tracking-tight">Notification Preferences</h3>
                                <p className="text-slate-500 text-sm font-normal">Control your communication workflow across devices.</p>
                            </div>
                            <div className="p-8 space-y-6">
                                <NotificationToggle
                                    title="OCR Extraction Complete"
                                    desc="Receive push updates when your neural scans are processed."
                                    defaultChecked
                                />
                                <NotificationToggle
                                    title="Institutional Trends"
                                    desc="Receive weekly digests of paper generation across your department."
                                />
                                <NotificationToggle
                                    title="Security & Credits"
                                    desc="Critical alerts regarding account security and credit balance."
                                    defaultChecked
                                />
                            </div>
                        </Card>

                        {/* Danger zone */}
                        <div className="pt-10 border-t border-slate-100 flex flex-col gap-4">
                            <div className="p-8 border border-red-100 bg-red-50/10 rounded-xl flex flex-col md:flex-row justify-between items-center gap-6">
                                <div className="text-center md:text-left space-y-1">
                                    <p className="font-bold text-red-600">Deactivate Teacher Account</p>
                                    <p className="text-sm text-slate-500 font-normal leading-relaxed">Permanently remove all papers, question banks, and folder history.</p>
                                </div>
                                <Button variant="outline" className="h-10 rounded-lg px-6 font-bold border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 transition-all">
                                    Deactivate Account
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}

function SettingsNavButton({ icon: Icon, label, active }: any) {
    return (
        <button className={cn(
            "flex items-center justify-between w-full px-4 py-3 rounded-lg transition-all group",
            active ? "bg-primary/5 text-primary" : "text-slate-500 hover:bg-slate-100"
        )}>
            <div className="flex items-center gap-4">
                <Icon className={cn("w-4 h-4", active ? "text-primary" : "text-slate-400 group-hover:text-slate-600")} />
                <span className="font-bold text-sm tracking-tight">{label}</span>
            </div>
            <ChevronRight className={cn("w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity", active ? "opacity-100" : "")} />
        </button>
    );
}

function NotificationToggle({ title, desc, defaultChecked }: any) {
    return (
        <div className="flex items-center justify-between gap-6 group">
            <div className="space-y-1">
                <p className="font-bold text-slate-900 group-hover:text-primary transition-colors">{title}</p>
                <p className="text-xs text-slate-500 font-normal leading-relaxed">{desc}</p>
            </div>
            <Switch defaultChecked={defaultChecked} />
        </div>
    );
}
