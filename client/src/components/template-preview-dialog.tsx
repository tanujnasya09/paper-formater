import * as React from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
    CheckCircle2,
    Target,
    Clock,
    ChevronRight,
    ShieldCheck,
    Zap,
    Layout,
    ScrollText,
    HelpCircle,
    Gem,
    ArrowUpRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Template } from "@/lib/templates-data";

interface TemplatePreviewDialogProps {
    template: Template | null;
    isOpen: boolean;
    onClose: () => void;
    onUse?: () => void;
}

export function TemplatePreviewDialog({
    template,
    isOpen,
    onClose,
    onUse,
}: TemplatePreviewDialogProps) {
    return (
        <Dialog
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent className="max-w-[1100px] w-[95vw] max-h-[90vh] p-0 overflow-hidden bg-white border-none shadow-2xl rounded-3xl flex flex-col md:flex-row">

                {/* LEFT PANEL */}
                <div className="md:w-[380px] bg-[#0F172A] p-10 flex flex-col shrink-0 overflow-hidden">
                    {template && (
                        <>
                            <div className="flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-[0.4em] mb-10">
                                <Gem className="w-4 h-4" />
                                Verified Blueprint
                            </div>

                            <div className="relative w-full rounded-3xl overflow-hidden border border-white/10 bg-slate-900 mb-10">
                                <div className="aspect-[4/5] relative">
                                    <img
                                        src={template.image}
                                        className="w-full h-full object-cover brightness-75"
                                        alt={template.title}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-transparent to-transparent flex flex-col justify-end p-6">
                                        <Badge className="w-fit bg-primary text-slate-950 text-[10px] font-bold uppercase px-3 py-1 rounded-lg mb-3">
                                            {template.board} COMPLIANT
                                        </Badge>
                                        <h3 className="text-white text-2xl font-bold leading-tight">
                                            {template.title}
                                        </h3>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6 mt-auto">
                                <SidebarMeta
                                    icon={Target}
                                    label="Total Capacity"
                                    value={`${template.marks} Marks`}
                                />
                                <SidebarMeta
                                    icon={Clock}
                                    label="Estimated Time"
                                    value="180 Minutes"
                                />
                                <SidebarMeta
                                    icon={ShieldCheck}
                                    label="Compliance"
                                    value="AI Verified Structure"
                                    color="text-emerald-400"
                                />
                            </div>
                        </>
                    )}
                </div>

                {/* RIGHT PANEL */}
                <div className="flex-1 flex flex-col bg-slate-50 min-h-0">

                    <DialogHeader className="p-10 bg-white border-b">
                        <div className="flex items-center gap-2 text-primary text-[10px] font-bold uppercase tracking-widest mb-3">
                            <ScrollText className="w-4 h-4" />
                            Examination Breakdown
                        </div>
                        <DialogTitle className="text-4xl font-bold text-slate-900">
                            Paper Architecture
                        </DialogTitle>
                        <DialogDescription className="text-slate-500 text-base mt-2">
                            Visualize the structural flow and mark distribution.
                        </DialogDescription>
                    </DialogHeader>

                    {/* Scroll Content */}
                    <ScrollArea className="flex-1 px-10 py-8">
                        {template?.sections && template.sections.length > 0 ? (
                            <div className="space-y-6">
                                {template.sections.map((section, idx) => (
                                    <div
                                        key={section.id}
                                        className="p-6 rounded-3xl bg-white border border-slate-200 hover:shadow-md transition"
                                    >
                                        <div className="flex justify-between items-center mb-3">
                                            <Badge variant="outline" className="text-xs font-bold">
                                                {section.marks} Marks
                                            </Badge>
                                            <span className="text-xs text-slate-400 uppercase font-bold">
                                                Part {String.fromCharCode(65 + idx)}
                                            </span>
                                        </div>

                                        <h4 className="text-xl font-bold text-slate-900 mb-2">
                                            {section.title}
                                        </h4>

                                        <p className="text-sm text-slate-500">
                                            {section.type} Based Section
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="h-60 flex items-center justify-center text-slate-400 border-2 border-dashed rounded-3xl">
                                No section structure defined
                            </div>
                        )}
                    </ScrollArea>

                    {/* Footer */}
                    <DialogFooter className="p-8 bg-white border-t flex justify-between">
                        <Button variant="ghost" onClick={onClose}>
                            Close
                        </Button>
                        {onUse && (
                            <Button onClick={onUse}>
                                Start Building
                            </Button>
                        )}
                    </DialogFooter>

                </div>
            </DialogContent>
        </Dialog>
    );
}

function SidebarMeta({ icon: Icon, label, value, color = "text-white" }: any) {
    return (
        <div className="flex items-center gap-5 group">
            <div className="w-12 h-12 rounded-[1.25rem] bg-white/5 flex items-center justify-center border border-white/5 shadow-inner transition-all group-hover:scale-110 group-hover:bg-primary/10">
                <Icon className="w-6 h-6 text-primary" />
            </div>
            <div className="space-y-0.5">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 leading-none">{label}</p>
                <p className={cn("text-base font-bold leading-none tracking-tight", color)}>{value}</p>
            </div>
        </div>
    );
}
