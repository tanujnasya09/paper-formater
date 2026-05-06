import { useState } from "react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";
import { Trash2, GripVertical, Plus, Type, Star, Layers, Hash, ChevronDown, ChevronUp } from "lucide-react";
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
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

interface QuestionEditorProps {
  question: QuestionItem;
  index: number;
  onUpdate: (id: string, updates: Partial<QuestionItem>) => void;
  onDelete: (id: string) => void;
  isNested?: boolean;
}

export function QuestionEditor({ question, index, onUpdate, onDelete, isNested }: QuestionEditorProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(isNested);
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

  if (isNested && isCollapsed) {
    return (
      <div 
        onClick={() => setIsCollapsed(false)}
        className="flex items-center justify-between gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200 transition-all cursor-pointer group"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
            {index + 1}
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold text-[10px] uppercase shrink-0 tracking-wider">
            {question.type === "question" ? "Standard" : question.type.toUpperCase()}
          </span>
          <p className="text-sm font-semibold text-slate-800 truncate flex-1">
            {question.text || <span className="text-slate-400 font-normal italic">Empty Question Text...</span>}
          </p>
          <span className="text-[10px] font-bold text-slate-400 bg-white border border-slate-200 px-2 py-1 rounded-lg shrink-0 uppercase tracking-wider">
            {question.marks || 0} Marks
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <Button 
            variant="ghost" 
            size="icon" 
            className="w-8 h-8 text-slate-400 hover:text-primary transition-colors hover:bg-white rounded-lg"
            onClick={(e) => {
              e.stopPropagation();
              setIsCollapsed(false);
            }}
          >
            <ChevronDown className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="w-8 h-8 text-slate-400 hover:text-destructive transition-colors hover:bg-white rounded-lg"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(question.id);
            }}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "group relative transition-all duration-300",
        isNested 
          ? "rounded-lg border border-slate-200 bg-white p-5 shadow-sm hover:border-slate-300" 
          : "rounded-xl border border-slate-200 p-6 bg-white shadow-sm",
        refineMutation.isPending && "opacity-60 pointer-events-none grayscale-[0.2]",
        !isNested && (question.type === "section_header"
          ? "bg-slate-50/50 border-slate-300 shadow-sm"
          : "bg-white border-slate-200"),
        isFocused
          ? "border-slate-400 shadow-md ring-4 ring-slate-100"
          : !isNested && "hover:border-slate-300 hover:shadow-md"
      )}
    >
      {/* Loading Overlay */}
      {refineMutation.isPending && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/60 backdrop-blur-[1px] rounded-xl">
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-md shadow-sm border border-slate-200">
            <Loader2 className="w-4 h-4 text-slate-600 animate-spin" />
            <span className="text-sm font-medium text-slate-700">Refining...</span>
          </div>
        </div>
      )}
      
      {/* Index Badge */}
      <div className={cn(
        "absolute -left-3 -top-3 w-7 h-7 rounded-md flex items-center justify-center font-semibold text-xs shadow-sm transition-all duration-300",
        isFocused ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-600 border border-slate-200"
      )}>
        {index + 1}
      </div>

      <div className="flex flex-col gap-6">
        {/* Header: Type & Marks Selection */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-500">Type</label>
              <Select
                value={question.type || "question"}
                onValueChange={(val) => onUpdate(question.id, { type: val as any })}
              >
                <SelectTrigger className="w-[180px] h-9 rounded-md bg-white border border-slate-200 text-slate-700 font-medium text-sm focus:ring-slate-100 transition-all">
                  <div className="flex items-center gap-2">
                    {question.type === "section_header" ? <Layers className="w-3.5 h-3.5" /> : <Type className="w-3.5 h-3.5 text-slate-500" />}
                    <SelectValue placeholder="Type" />
                  </div>
                </SelectTrigger>
                <SelectContent className="rounded-md border-slate-200 shadow-lg">
                  {!isNested && <SelectItem value="section_header" className="font-medium text-slate-800">Section Header</SelectItem>}
                  <SelectItem value="question" className="font-medium">Standard Question</SelectItem>
                  <SelectItem value="mcq" className="font-medium">Multiple Choice</SelectItem>
                  <SelectItem value="vsa" className="font-medium">Very Short Answer</SelectItem>
                  <SelectItem value="sa" className="font-medium">Short Answer</SelectItem>
                  <SelectItem value="la" className="font-medium">Long Answer</SelectItem>
                  <SelectItem value="case_study" className="font-medium">Case Study</SelectItem>
                  <SelectItem value="sub_question" className="font-medium">Sub Question</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {question.type !== "section_header" && (
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-500">Marks</label>
                <div className="relative">
                  <Hash className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <Input
                    type="number"
                    value={question.marks || 0}
                    onChange={(e) => onUpdate(question.id, { marks: parseInt(e.target.value) || 0 })}
                    className="w-20 h-9 pl-8 rounded-md bg-white border-slate-200 font-medium text-sm focus:ring-slate-100"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            {isNested && (
              <Button
                variant="ghost"
                size="icon"
                className="w-8 h-8 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                onClick={() => setIsCollapsed(true)}
                title="Collapse Question"
              >
                <ChevronUp className="w-4 h-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50"
              onClick={() => onDelete(question.id)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
            <div className="w-8 h-8 rounded-md flex items-center justify-center text-slate-300 cursor-grab active:cursor-grabbing hover:bg-slate-100">
              <GripVertical className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="relative">
          {question.type === "section_header" ? (
            <Input
              defaultValue={question.text}
              onBlur={(e) => {
                setIsFocused(false);
                if (e.target.value !== question.text) {
                  onUpdate(question.id, { text: e.target.value });
                }
              }}
              onFocus={() => setIsFocused(true)}
              className="h-12 text-lg font-semibold text-slate-800 border-slate-200 bg-white rounded-md px-3 focus-visible:ring-slate-100 placeholder:text-slate-400 shadow-sm"
              placeholder="Enter Section Title (e.g. Section A: Multiple Choice)"
            />
          ) : (
            <Textarea
              defaultValue={question.text}
              onBlur={(e) => {
                setIsFocused(false);
                if (e.target.value !== question.text) {
                  onUpdate(question.id, { text: e.target.value });
                }
              }}
              onFocus={() => setIsFocused(true)}
              className="min-h-[100px] text-base leading-relaxed resize-none border-0 focus-visible:ring-0 bg-transparent p-0 placeholder:text-slate-300 font-normal text-slate-800"
              placeholder="Compose your question here..."
            />
          )}

          {question.type === 'mcq' && (
            <div className="mt-4 p-4 rounded-md bg-white border border-slate-200 space-y-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                  <Star className="w-3 h-3 text-slate-400" /> Options
                </span>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="h-7 text-xs font-medium text-slate-600 hover:bg-slate-50 rounded-md px-2 border-slate-200"
                  onClick={() => {
                    const currentOptions = question.options || ["", "", "", ""];
                    onUpdate(question.id, { options: [...currentOptions, ""] });
                  }}
                >
                  <Plus className="w-3 h-3 mr-1" /> Add Option
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {(question.options || ["", "", "", ""]).map((opt, i) => (
                  <div key={i} className="flex items-center gap-2 group/option">
                    <div className="w-7 h-7 rounded-md bg-slate-50 border border-slate-200 flex items-center justify-center text-xs font-semibold text-slate-500 uppercase">
                      {String.fromCharCode(64 + i + 1)}
                    </div>
                    <Input 
                      className="h-9 rounded-md border-slate-200 bg-white placeholder:text-slate-300 text-sm font-normal text-slate-800 focus:ring-slate-100 shadow-sm" 
                      placeholder={`Option ${i + 1}`} 
                      defaultValue={opt}
                      onBlur={(e) => {
                        const newOptions = [...(question.options || ["", "", "", ""])];
                        if (newOptions[i] !== e.target.value) {
                          newOptions[i] = e.target.value;
                          onUpdate(question.id, { options: newOptions });
                        }
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {question.type !== "section_header" && (
            <div className="mt-4 p-4 rounded-md bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <Star className="w-3 h-3 text-slate-400" /> Answer Key / Evaluation
              </span>
              <Textarea
                className="min-h-[60px] rounded-md border-slate-200 bg-white placeholder:text-slate-400 text-sm font-normal text-slate-800 focus:ring-slate-100 p-2.5 leading-relaxed shadow-sm" 
                placeholder="Enter correct answers, solution or evaluation criteria..." 
                defaultValue={question.answer || ""}
                onBlur={(e) => {
                  setIsFocused(false);
                  if (e.target.value !== question.answer) {
                    onUpdate(question.id, { answer: e.target.value });
                  }
                }}
                onFocus={() => setIsFocused(true)}
              />
            </div>
          )}

          {question.type !== "section_header" && question.subQuestions && question.subQuestions.length > 0 && (
            <div className="mt-4 p-4 rounded-md bg-white border border-slate-200 space-y-3">
              <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <Layers className="w-3 h-3 text-slate-400" /> Sub-Questions
              </span>
              <div className="space-y-2">
                {question.subQuestions.map((sub: any, i: number) => (
                  <div key={sub.id} className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded bg-white border border-slate-200 text-slate-600 flex items-center justify-center font-semibold text-xs">
                          {String.fromCharCode(97 + i)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1.5">
                          <label className="text-xs font-medium text-slate-500">Marks</label>
                          <Input
                            type="number"
                            value={sub.marks || 0}
                            onChange={(e) => {
                              const newSub = [...question.subQuestions!];
                              newSub[i] = { ...newSub[i], marks: parseInt(e.target.value) || 0 };
                              onUpdate(question.id, { subQuestions: newSub });
                            }}
                            className="w-14 h-7 rounded border-slate-200 font-medium text-xs focus:ring-slate-100 text-center px-1"
                          />
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="w-7 h-7 rounded text-slate-400 hover:text-red-600 hover:bg-white"
                          onClick={() => {
                            const newSub = question.subQuestions!.filter((_, idx) => idx !== i);
                            onUpdate(question.id, { subQuestions: newSub });
                          }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                    <Textarea
                      className="min-h-[50px] rounded border-slate-200 bg-white placeholder:text-slate-400 text-sm font-normal text-slate-800 focus:ring-slate-100 p-2 leading-relaxed shadow-sm" 
                      placeholder="Sub-question text..." 
                      defaultValue={sub.text || ""}
                      onBlur={(e) => {
                        setIsFocused(false);
                        const newSub = [...question.subQuestions!];
                        if (newSub[i].text !== e.target.value) {
                          newSub[i] = { ...newSub[i], text: e.target.value };
                          onUpdate(question.id, { subQuestions: newSub });
                        }
                      }}
                      onFocus={() => setIsFocused(true)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Footer */}
        {question.type !== "section_header" && (
          <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="h-8 rounded-md px-3 gap-1.5 text-slate-600 font-medium text-xs hover:bg-slate-50"
                  onClick={() => {
                    const currentSub = question.subQuestions || [];
                    const newSub = [
                      ...currentSub,
                      { id: Math.random().toString(36).substr(2, 9), text: "", type: "sub_question", marks: 1 }
                    ];
                    onUpdate(question.id, { subQuestions: newSub });
                  }}
                >
                  <Plus className="w-3.5 h-3.5" /> Add Sub-Question
                </Button>
              </TooltipTrigger>
              <TooltipContent className="rounded-md border-slate-200 bg-slate-800 text-white p-2 shadow-md">
                <p className="text-xs">Add a nested sub-question</p>
              </TooltipContent>
            </Tooltip>

            <div className="ml-auto">
              <DropdownMenu>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-md px-3 gap-1.5 font-medium text-xs border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                      >
                        {refineMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5 text-slate-500" />}
                        AI Refine
                      </Button>
                    </DropdownMenuTrigger>
                  </TooltipTrigger>
                  <TooltipContent className="rounded-md border-slate-200 bg-slate-800 text-white p-2 shadow-md">
                    <p className="text-xs">Improve phrasing or change difficulty</p>
                  </TooltipContent>
                </Tooltip>
                <DropdownMenuContent align="end" className="w-[200px] rounded-md p-1 shadow-md border-slate-200">
                  <DropdownMenuLabel className="text-xs font-semibold text-slate-500 px-2 py-1.5">AI Tools</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-100" />
                  
                  {true || user?.isPremium ? (
                    <>
                      <DropdownMenuSub>
                        <DropdownMenuSubTrigger className="rounded gap-2 text-sm">
                          <Star className="w-3.5 h-3.5 text-slate-500" /> Difficulty
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent className="rounded-md p-1 shadow-md border-slate-200 min-w-[140px]">
                          <DropdownMenuItem onClick={() => handleRefine("easy", "academic")} className="rounded text-sm">Recall (Easy)</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleRefine("medium", "academic")} className="rounded text-sm">Conceptual (Medium)</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleRefine("hard", "academic")} className="rounded text-sm">Analytical (Hard)</DropdownMenuItem>
                        </DropdownMenuSubContent>
                      </DropdownMenuSub>

                      <DropdownMenuSub>
                        <DropdownMenuSubTrigger className="rounded gap-2 text-sm">
                          <Type className="w-3.5 h-3.5 text-slate-500" /> Tone
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent className="rounded-md p-1 shadow-md border-slate-200 min-w-[140px]">
                          <DropdownMenuItem onClick={() => handleRefine("medium", "academic")} className="rounded text-sm">Academic</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleRefine("medium", "conversational")} className="rounded text-sm">Conversational</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleRefine("medium", "concise")} className="rounded text-sm">Concise</DropdownMenuItem>
                        </DropdownMenuSubContent>
                      </DropdownMenuSub>
                    </>
                  ) : (
                    <div className="px-3 py-3 text-center">
                      <p className="text-xs font-semibold text-slate-900 mb-2">Pro Feature</p>
                      <Button size="sm" variant="default" className="w-full rounded text-xs h-7" asChild>
                        <a href="/billing">Upgrade</a>
                      </Button>
                    </div>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
