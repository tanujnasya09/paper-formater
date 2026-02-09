import { useState } from "react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Trash2, GripVertical } from "lucide-react";
import { type QuestionItem } from "@shared/schema";
import { motion } from "framer-motion";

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
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`
        group relative rounded-xl border-2 transition-all duration-200 bg-card p-4
        ${isFocused ? 'border-primary ring-4 ring-primary/5 shadow-lg' : 'border-border shadow-sm hover:border-primary/50'}
      `}
    >
      <div className="flex gap-4">
        <div className="flex flex-col items-center gap-2 pt-2 text-muted-foreground">
          <GripVertical className="w-5 h-5 cursor-move" />
          <span className="font-bold font-display text-lg">Q{index + 1}</span>
        </div>
        
        <div className="flex-1 space-y-2">
          <Textarea
            value={question.text}
            onChange={(e) => onUpdate(question.id, e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="min-h-[100px] text-lg leading-relaxed resize-none border-0 focus-visible:ring-0 bg-transparent p-0 placeholder:text-muted-foreground/50"
            placeholder="Type your question here..."
          />
        </div>

        <div className="pt-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            onClick={() => onDelete(question.id)}
          >
            <Trash2 className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
