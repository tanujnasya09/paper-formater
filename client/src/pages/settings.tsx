import { useAuth } from "@/hooks/use-auth";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
    Sparkles
} from "lucide-react";
import { motion } from "framer-motion";

export default function SettingsPage() {
    const { user } = useAuth();

    if (!user) return null;

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-10 pb-20">
                {/* Header */}
                <div className="space-y-1">
                    <h1 className="text-4xl font-black font-display tracking-tight text-slate-900 leading-none">Settings</h1>
                    <p className="text-slate-500 font-medium text-lg">Manage your account preferences and configurations.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* Navigation Sidebar (Local) */}
                    <div className="lg:col-span-1 space-y-4">
                        <Card className="p-4 border-slate-200/60 bg-white rounded-[2.5rem] shadow-sm overflow-hidden">
                            <nav className="flex flex-col gap-1">
                                <SettingsNavButton icon={User} label="Profile Information" active />
                                <SettingsNavButton icon={Bell} label="Notifications" />
                                <SettingsNavButton icon={Lock} label="Security & Password" />
                                <SettingsNavButton icon={CreditCard} label="Billing & Plan" />
                                <SettingsNavButton icon={Globe} label="Display & Language" />
                            </nav>
                        </Card>

                        {/* Pro Badge */}
                        <Card className="p-6 bg-gradient-to-br from-primary to-accent rounded-[2.5rem] text-white shadow-xl shadow-primary/20 relative overflow-hidden">
                            <Sparkles className="absolute -right-4 -top-4 w-24 h-24 text-white/10 rotate-12" />
                            <div className="relative z-10">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-[10px] font-black uppercase tracking-widest mb-4 border border-white/20">
                                    <Zap className="w-3 h-3 fill-white" /> Pro Member
                                </div>
                                <h3 className="text-xl font-black font-display mb-1">Teacher Pro</h3>
                                <p className="text-sm font-medium text-white/70 mb-6">Enjoy unlimited neural OCR and custom school branding.</p>
                                <Button className="w-full bg-white text-primary hover:bg-slate-100 font-bold rounded-2xl h-11">
                                    Manage Subscription
                                </Button>
                            </div>
                        </Card>
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Profile Section */}
                        <Card className="border-slate-200/60 bg-white rounded-[2.5rem] shadow-sm overflow-hidden">
                            <div className="p-8 border-b border-slate-50">
                                <h3 className="text-xl font-black font-display text-slate-900">Personal Information</h3>
                                <p className="text-slate-500 text-sm font-medium">This information will be used for your generated papers.</p>
                            </div>
                            <div className="p-8 space-y-8">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">First Name</Label>
                                        <Input defaultValue={user.firstName || ""} className="h-12 border-slate-200/60 rounded-2xl bg-slate-50/50" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Last Name</Label>
                                        <Input defaultValue={user.lastName || ""} className="h-12 border-slate-200/60 rounded-2xl bg-slate-50/50" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Professional Email</Label>
                                    <Input defaultValue={user.email || ""} disabled className="h-12 border-slate-200/60 rounded-2xl bg-slate-100/50 opacity-60" />
                                    <p className="text-[10px] text-slate-400 font-medium ml-1">Email cannot be changed manually. Contact support for assistance.</p>
                                </div>

                                <div className="pt-4 flex justify-end">
                                    <Button className="h-12 px-10 rounded-2xl font-black shadow-xl shadow-primary/20">
                                        Update Profile
                                    </Button>
                                </div>
                            </div>
                        </Card>

                        {/* Notifications Section */}
                        <Card className="border-slate-200/60 bg-white rounded-[2.5rem] shadow-sm overflow-hidden">
                            <div className="p-8 border-b border-slate-50">
                                <h3 className="text-xl font-black font-display text-slate-900">Workflow Notifications</h3>
                                <p className="text-slate-500 text-sm font-medium">Control how and when you receive updates.</p>
                            </div>
                            <div className="p-8 space-y-6">
                                <NotificationToggle
                                    title="OCR Complete"
                                    desc="Receive a notification when your AI scan is finished."
                                    defaultChecked
                                />
                                <NotificationToggle
                                    title="Weekly Analytics"
                                    desc="Get a summary of your paper generation trends every Monday."
                                    defaultChecked
                                />
                                <NotificationToggle
                                    title="Security Alerts"
                                    desc="Important updates about your account security and credits."
                                    defaultChecked
                                />
                            </div>
                        </Card>

                        {/* Danger zone */}
                        <div className="pt-10 border-t border-slate-100 flex flex-col gap-4">
                            <h4 className="text-xs font-black uppercase tracking-widest text-red-500 ml-1">Danger Zone</h4>
                            <div className="p-8 border border-red-100 bg-red-50/30 rounded-[2.5rem] flex flex-col md:flex-row justify-between items-center gap-6">
                                <div className="text-center md:text-left">
                                    <p className="font-bold text-slate-900">Deactivate Account</p>
                                    <p className="text-sm text-slate-500 font-medium">This will permanently delete all your papers and analytics.</p>
                                </div>
                                <Button variant="destructive" className="h-11 rounded-xl px-6 font-bold bg-white text-red-500 border-red-100 hover:bg-red-50 transition-colors">
                                    Delete Forever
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
            "flex items-center justify-between w-full px-5 py-4 rounded-2xl transition-all group",
            active ? "bg-primary/5 text-primary" : "text-slate-500 hover:bg-slate-50"
        )}>
            <div className="flex items-center gap-4">
                <Icon className={cn("w-5 h-5", active ? "text-primary" : "text-slate-400 group-hover:text-slate-600")} />
                <span className="font-bold text-sm tracking-tight">{label}</span>
            </div>
            <ChevronRight className={cn("w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity", active ? "opacity-100" : "")} />
        </button>
    );
}

function NotificationToggle({ title, desc, defaultChecked }: any) {
    return (
        <div className="flex items-center justify-between gap-6">
            <div className="space-y-1">
                <p className="font-bold text-slate-900">{title}</p>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">{desc}</p>
            </div>
            <Switch defaultChecked={defaultChecked} />
        </div>
    );
}
