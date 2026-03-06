import { useState } from "react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";
import { Trash2, GripVertical, Plus, Type, Star, Layers, Hash } from "lucide-react";
import { type QuestionItem } from "@shared/schema";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sparkles, Wand2, Loader2 } from "lucide-react";
import { useRefineQuestion } from "@/hooks/use-dashboard";
import { useAuth } from "@/hooks/use-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";

interface QuestionEditorProps {
  question: QuestionItem;
  index: number;
  onUpdate: (id: string, updates: Partial<QuestionItem>) => void;
  onDelete: (id: string) => void;
}

export function QuestionEditor({ question, index, onUpdate, onDelete }: QuestionEditorProps) {
  const [isFocused, setIsFocused] = useState(false);
  const { user } = useAuth();
  const refineMutation = useRefineQuestion();

  const handleRefine = (difficulty: string, tone: string) => {
    refineMutation.mutate({
      text: question.text,
      difficulty,
      tone
    }, {
      onSuccess: (data) => {
        onUpdate(question.id, { text: data.refinedText });
      }
    });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "group relative rounded-[2.5rem] border-2 transition-all duration-500 bg-white p-8",
        refineMutation.isPending && "opacity-70 pointer-events-none grayscale-[0.5]",
        isFocused
          ? "border-primary shadow-[0_32px_64px_-12px_rgba(var(--primary-rgb),0.12)] ring-8 ring-primary/5 translate-x-1"
          : "border-slate-100 shadow-sm hover:border-slate-200 hover:shadow-xl hover:shadow-slate-200/20"
      )}
    >
      {/* Loading Overlay */}
      {refineMutation.isPending && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/40 backdrop-blur-[2px] rounded-[2.5rem]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-primary animate-pulse" />
            </div>
            <span className="text-xs font-black uppercase tracking-widest text-primary animate-pulse">AI Refinement in progress...</span>
          </div>
        </div>
      )}
      {/* Index Badge */}
      <div className={cn(
        "absolute -left-4 top-8 w-10 h-10 rounded-xl flex items-center justify-center font-black font-display text-sm shadow-lg transition-all duration-500",
        isFocused ? "bg-primary text-white scale-110 -rotate-3" : "bg-slate-900 text-white"
      )}>
        {index + 1}
      </div>

      <div className="flex flex-col gap-8">
        {/* Header: Type & Marks Selection */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-50 pb-6">
          <div className="flex items-center gap-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Question Type</label>
              <Select
                value={question.type || "question"}
                onValueChange={(val) => onUpdate(question.id, { type: val as any })}
              >
                <SelectTrigger className="w-[180px] h-11 rounded-xl bg-slate-50 border-slate-100 font-bold text-sm focus:ring-primary/20">
                  <div className="flex items-center gap-2">
                    <Type className="w-4 h-4 text-primary" />
                    <SelectValue placeholder="Type" />
                  </div>
                </SelectTrigger>
                <SelectContent className="rounded-xl border-slate-100 shadow-2xl">
                  <SelectItem value="question" className="rounded-lg font-bold">Standard Question</SelectItem>
                  <SelectItem value="mcq" className="rounded-lg font-bold">Multiple Choice (MCQ)</SelectItem>
                  <SelectItem value="section_header" className="rounded-lg font-bold">Section Header</SelectItem>
                  <SelectItem value="sub_question" className="rounded-lg font-bold">Sub Question</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Weightage</label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  type="number"
                  value={question.marks || 0}
                  onChange={(e) => onUpdate(question.id, { marks: parseInt(e.target.value) || 0 })}
                  className="w-24 h-11 pl-9 rounded-xl bg-slate-50 border-slate-100 font-bold text-sm focus:ring-primary/20"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="w-11 h-11 rounded-xl text-slate-400 hover:text-destructive hover:bg-destructive/10 transition-all"
              onClick={() => onDelete(question.id)}
            >
              <Trash2 className="w-5 h-5" />
            </Button>
            <div className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-300 cursor-grab active:cursor-grabbing hover:bg-slate-50 transition-colors">
              <GripVertical className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="relative">
          <Textarea
            value={question.text}
            onChange={(e) => onUpdate(question.id, { text: e.target.value })}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="min-h-[140px] text-lg md:text-xl leading-relaxed resize-none border-0 focus-visible:ring-0 bg-transparent p-0 placeholder:text-slate-200 font-medium selection:bg-primary/20"
            placeholder={question.type === 'section_header' ? 'Enter Section Title (e.g. Section A: Biology)' : 'Compose your question here...'}
          />

          {question.type === 'mcq' && (
            <div className="mt-6 p-6 rounded-[1.5rem] bg-slate-50 border border-slate-100 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <Star className="w-3 h-3 text-primary fill-primary" /> MCQ Options
                </span>
                <Button variant="ghost" size="sm" className="h-7 text-[10px] font-black uppercase tracking-widest text-primary hover:bg-white rounded-lg px-3 border border-primary/10">
                  <Plus className="w-3 h-3 mr-1" /> Add Option
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="flex items-center gap-3 group/option">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[10px] font-black text-slate-400 group-hover/option:border-primary group-hover/option:text-primary transition-colors uppercase">
                      {String.fromCharCode(64 + i)}
                    </div>
                    <Input className="h-10 rounded-xl border-slate-200 bg-white placeholder:text-slate-300 text-sm font-medium focus:ring-primary/10" placeholder={`Option ${i}...`} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Footer */}
        <div className="flex items-center gap-4 pt-4 border-t border-slate-50">
          <Button variant="ghost" className="h-10 rounded-xl px-4 gap-2 text-primary font-black text-[10px] uppercase tracking-widest hover:bg-primary/5">
            <Plus className="w-4 h-4" /> Add Sub-Question
          </Button>
          <Button variant="ghost" className="h-10 rounded-xl px-4 gap-2 text-slate-400 font-black text-[10px] uppercase tracking-widest hover:bg-slate-50">
            <Layers className="w-4 h-4" /> Add Note / Answer Key
          </Button>

          <div className="ml-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "h-10 rounded-xl px-4 gap-2 font-black text-[10px] uppercase tracking-widest border-2 transition-all",
                    user?.isPremium
                      ? "text-primary border-primary/20 hover:bg-primary/5 hover:border-primary/40"
                      : "text-slate-400 border-slate-100 hover:bg-slate-50"
                  )}
                >
                  {refineMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                  Refine with AI
                  {!user?.isPremium && <Sparkles className="w-3 h-3 fill-amber-400 text-amber-500 ml-1" />}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[220px] rounded-2xl p-2 shadow-2xl border-slate-100">
                <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-3 py-2">Enhancement Engine</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-slate-50" />

                {user?.isPremium ? (
                  <>
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger className="rounded-xl font-bold gap-2">
                        <Star className="w-4 h-4 text-amber-500 fill-amber-500" /> Adjust Difficulty
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent className="rounded-xl p-2 shadow-xl border-slate-100 min-w-[150px]">
                        <DropdownMenuItem onClick={() => handleRefine("easy", "academic")} className="rounded-lg font-bold">Simple/Recall (Easy)</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleRefine("medium", "academic")} className="rounded-lg font-bold">Conceptual (Medium)</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleRefine("hard", "academic")} className="rounded-lg font-bold">HOTS/Analytical (Hard)</DropdownMenuItem>
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>

                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger className="rounded-xl font-bold gap-2">
                        <Type className="w-4 h-4 text-blue-500" /> Change Tone
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent className="rounded-xl p-2 shadow-xl border-slate-100 min-w-[150px]">
                        <DropdownMenuItem onClick={() => handleRefine("medium", "academic")} className="rounded-lg font-bold">Academic Standard</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleRefine("medium", "conversational")} className="rounded-lg font-bold">Conversational/Real-world</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleRefine("medium", "concise")} className="rounded-lg font-bold">Short & Direct</DropdownMenuItem>
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                  </>
                ) : (
                  <div className="px-3 py-4 text-center">
                    <Sparkles className="w-8 h-8 text-amber-500 mx-auto mb-3" />
                    <p className="text-xs font-bold text-slate-900 mb-1">Upgrade to Premium</p>
                    <p className="text-[10px] text-slate-500 font-medium leading-relaxed mb-4">Unlock AI-powered tone and difficulty adjustments.</p>
                    <Button size="sm" variant="default" className="w-full rounded-xl text-[10px] font-black uppercase tracking-widest h-8" asChild>
                      <a href="/billing">Upgrade Now</a>
                    </Button>
                  </div>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
