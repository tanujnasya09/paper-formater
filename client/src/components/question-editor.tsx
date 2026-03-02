import { useState } from "react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Trash2, GripVertical, Plus } from "lucide-react";
import { type QuestionItem } from "@shared/schema";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface QuestionEditorProps {
  question: QuestionItem;
  index: number;
  onUpdate: (id: string, text: string) => void;
  onDelete: (id: string) => void;
}

export function QuestionEditor({ question, index, onUpdate, onDelete }: QuestionEditorProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "group relative rounded-[2rem] border-2 transition-all duration-300 bg-card/40 backdrop-blur-sm p-6 overflow-hidden",
        isFocused ? "border-primary shadow-2xl shadow-primary/10 ring-8 ring-primary/5 translate-x-2 bg-card" : "border-border/40 shadow-sm hover:border-primary/30"
      )}
    >
      {/* Number Badge */}
      <div className={cn(
        "absolute top-0 left-0 w-12 h-12 flex items-center justify-center font-black font-display text-sm transition-colors",
        isFocused ? "bg-primary text-white" : "bg-muted text-muted-foreground/50"
      )}>
        {index + 1}
      </div>

      <div className="flex gap-6 mt-4">
        <div className="flex flex-col items-center gap-4 text-muted-foreground/30 pt-2 group-hover:text-primary/40 transition-colors">
          <GripVertical className="w-5 h-5 cursor-grab active:cursor-grabbing" />
        </div>

        <div className="flex-1">
          <Textarea
            value={question.text}
            onChange={(e) => onUpdate(question.id, e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="min-h-[120px] text-xl leading-relaxed resize-none border-0 focus-visible:ring-0 bg-transparent p-0 placeholder:text-muted-foreground/30 font-medium selection:bg-primary/20"
            placeholder="What is the next question?"
          />

          <div className="flex items-center gap-6 mt-6 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Marks</span>
              <div className="flex items-center bg-muted/50 rounded-lg px-2 py-1">
                <span className="text-sm font-bold text-primary">{question.marks || 5}</span>
              </div>
            </div>
            <div className="w-px h-4 bg-border/40" />
            <div className="flex items-center gap-2 cursor-pointer hover:text-primary transition-colors">
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Sub-questions</span>
              <Plus className="w-3 h-3" />
            </div>
          </div>
        </div>

        <div className="pt-1">
          <Button
            variant="ghost"
            size="icon"
            className="w-12 h-12 rounded-2xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all opacity-0 group-hover:opacity-100"
            onClick={() => onDelete(question.id)}
          >
            <Trash2 className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Side accent */}
      <div className={cn(
        "absolute top-0 left-0 bottom-0 w-1.5 transition-all",
        isFocused ? "bg-primary" : "bg-transparent"
      )} />
    </motion.div>
  );
}
