// import { useState } from "react";
// import { useAuth } from "@/hooks/use-auth";
// import { usePapers } from "@/hooks/use-papers";
// import { Layout } from "@/components/layout";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
// import {
//     PlusCircle, FileText, Download, Loader2, School, Clock, TrendingUp, Zap, ArrowRight, Trash2,
//     Eye, MoreVertical, Share2, Copy, AlertTriangle, CheckCircle, X, Calendar, BarChart3
// } from "lucide-react";
// import { Link, useLocation } from "wouter";
// import { motion, AnimatePresence } from "framer-motion";
// import { useToast } from "@/hooks/use-toast";
// import { cn } from "@/lib/utils";

// export default function Dashboard() {
//     const { user, isLoading: isAuthLoading } = useAuth();
//     const { data: papers, isLoading: isPapersLoading } = usePapers();
//     const [, setLocation] = useLocation();
//     const [selectedPaper, setSelectedPaper] = useState<any>(null);
//     const [viewModalOpen, setViewModalOpen] = useState(false);
//     const [deleteModalOpen, setDeleteModalOpen] = useState(false);
//     const [deletingPaperId, setDeletingPaperId] = useState<string | null>(null);
//     const [deletingLoading, setDeletingLoading] = useState(false);
//     const { toast } = useToast();

//     if (isAuthLoading) {
//         return (
//             <div className="min-h-screen flex items-center justify-center bg-background">
//                 <Loader2 className="w-8 h-8 animate-spin text-primary" />
//             </div>
//         );
//     }

//     if (!user) {
//         setLocation("/auth");
//         return null;
//     }

//     const handleViewPaper = (paper: any) => {
//         setSelectedPaper(paper);
//         setViewModalOpen(true);
//     };

//     const handleDeleteClick = (paperId: string, e: React.MouseEvent) => {
//         e.stopPropagation();
//         setDeletingPaperId(paperId);
//         setDeleteModalOpen(true);
//     };

//     const handleConfirmDelete = async () => {
//         if (!deletingPaperId) return;

//         setDeletingLoading(true);
//         try {
//             // Call delete API
//             const response = await fetch(`/api/papers/${deletingPaperId}`, {
//                 method: "DELETE",
//             });

//             if (!response.ok) {
//                 throw new Error("Failed to delete paper");
//             }

//             toast({
//                 title: "Paper Deleted",
//                 description: "Your question paper has been deleted successfully.",
//             });

//             setDeleteModalOpen(false);
//             setDeletingPaperId(null);

//             // Refresh papers list (if using react-query, use invalidateQueries)
//             window.location.reload();
//         } catch (error: any) {
//             toast({
//                 title: "Delete Failed",
//                 description: error.message || "Could not delete paper",
//                 variant: "destructive",
//             });
//         } finally {
//             setDeletingLoading(false);
//         }
//     };

//     const handleDownloadPaper = (pdfUrl: string, e: React.MouseEvent) => {
//         e.stopPropagation();
//         window.open(pdfUrl, "_blank");
//     };

//     const handleCopyLink = (paper: any) => {
//         const link = `${window.location.origin}/papers/${paper.id}`;
//         navigator.clipboard.writeText(link);
//         toast({
//             title: "Link Copied!",
//             description: "Paper link copied to clipboard.",
//         });
//     };

//     return (
//         <Layout>
//             {/* Header Section */}
//             <motion.div
//                 initial={{ opacity: 0, y: -20 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6 pb-8 border-b border-border/40"
//             >
//                 <div className="space-y-2">
//                     <motion.div
//                         initial={{ opacity: 0, x: -20 }}
//                         animate={{ opacity: 1, x: 0 }}
//                         transition={{ delay: 0.1 }}
//                         className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest mb-2"
//                     >
//                         <Zap className="w-3 h-3 fill-primary" />
//                         Live Dashboard
//                     </motion.div>
//                     <h1 className="text-4xl md:text-5xl font-display font-black tracking-tight text-foreground">
//                         Welcome, <span className="text-gradient underline decoration-primary/20 underline-offset-8 decoration-4">
//                             {user.firstName || "Teacher"}
//                         </span>
//                     </h1>
//                     <p className="text-muted-foreground text-lg font-medium max-w-md">
//                         Your command center for high-quality exam preparations.
//                     </p>
//                 </div>
//                 <motion.div
//                     initial={{ opacity: 0, y: 20 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     transition={{ delay: 0.2 }}
//                     className="flex gap-4 w-full md:w-auto"
//                 >
//                     <Link href="/create" className="flex-1 md:flex-none">
//                         <Button
//                             size="lg"
//                             className="w-full md:w-auto shadow-2xl shadow-primary/30 rounded-2xl h-14 px-8 text-lg font-bold hover:-translate-y-1 transition-all"
//                         >
//                             <PlusCircle className="mr-2 h-6 w-6" />
//                             Generate New Paper
//                         </Button>
//                     </Link>
//                 </motion.div>
//             </motion.div>

//             {/* Stats Overview */}
//             <motion.div
//                 initial={{ opacity: 0, y: 20 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 transition={{ delay: 0.2 }}
//                 className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
//             >
//                 <StatCard
//                     title="Total Papers"
//                     value={papers?.length || 0}
//                     icon={FileText}
//                     color="text-blue-500"
//                     bg="bg-blue-500/10"
//                     delay={0}
//                 />
//                 <StatCard
//                     title="Available Credits"
//                     value={user.credits}
//                     icon={Zap}
//                     color="text-amber-500"
//                     bg="bg-amber-500/10"
//                     delay={0.1}
//                 />
//                 <StatCard
//                     title="Subject Reach"
//                     value={new Set(papers?.map((p: any) => p.subject)).size || 0}
//                     icon={School}
//                     color="text-indigo-500"
//                     bg="bg-indigo-500/10"
//                     delay={0.2}
//                 />
//                 <StatCard
//                     title="Productivity Score"
//                     value="High"
//                     icon={TrendingUp}
//                     color="text-emerald-500"
//                     bg="bg-emerald-500/10"
//                     delay={0.3}
//                 />
//             </motion.div>

//             {/* Papers Section Header */}
//             <motion.div
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 transition={{ delay: 0.3 }}
//                 className="flex items-center justify-between mb-8"
//             >
//                 <h2 className="text-2xl font-display font-bold flex items-center gap-3">
//                     Recent Papers
//                     <span className="text-xs py-1 px-2 rounded-lg bg-muted font-bold text-muted-foreground">
//                         {papers?.length || 0}
//                     </span>
//                 </h2>
//                 <Button
//                     variant="ghost"
//                     size="sm"
//                     className="font-bold text-primary hover:bg-primary/5 rounded-xl"
//                 >
//                     View All Activity <ArrowRight className="ml-2 w-4 h-4" />
//                 </Button>
//             </motion.div>

//             {/* Papers Grid */}
//             {isPapersLoading ? (
//                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                     {[1, 2, 3].map((i) => (
//                         <motion.div
//                             key={i}
//                             initial={{ opacity: 0 }}
//                             animate={{ opacity: 1 }}
//                             transition={{ delay: i * 0.1 }}
//                             className="h-64 rounded-2xl bg-muted/50 animate-pulse"
//                         />
//                     ))}
//                 </div>
//             ) : papers?.length === 0 ? (
//                 <EmptyState />
//             ) : (
//                 <motion.div
//                     layout
//                     className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
//                 >
//                     <AnimatePresence>
//                         {papers?.map((paper: any, idx: number) => (
//                             <PaperCard
//                                 key={paper.id}
//                                 paper={paper}
//                                 index={idx}
//                                 onView={handleViewPaper}
//                                 onDelete={handleDeleteClick}
//                                 onDownload={handleDownloadPaper}
//                             />
//                         ))}
//                     </AnimatePresence>
//                 </motion.div>
//             )}

//             {/* View Modal */}
//             <ViewPaperModal
//                 paper={selectedPaper}
//                 isOpen={viewModalOpen}
//                 onClose={() => setViewModalOpen(false)}
//                 onDownload={(url) => window.open(url, "_blank")}
//                 onCopyLink={() => handleCopyLink(selectedPaper)}
//             />

//             {/* Delete Confirmation Modal */}
//             <DeleteConfirmationModal
//                 isOpen={deleteModalOpen}
//                 onClose={() => setDeleteModalOpen(false)}
//                 onConfirm={handleConfirmDelete}
//                 paperTitle={selectedPaper?.title || ""}
//                 isLoading={deletingLoading}
//             />
//         </Layout>
//     );
// }

// function PaperCard({
//     paper,
//     index,
//     onView,
//     onDelete,
//     onDownload,
// }: {
//     paper: any;
//     index: number;
//     onView: (paper: any) => void;
//     onDelete: (id: string, e: React.MouseEvent) => void;
//     onDownload: (url: string, e: React.MouseEvent) => void;
// }) {
//     const [showMenu, setShowMenu] = useState(false);

//     return (
//         <motion.div
//             layout
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: -20, scale: 0.95 }}
//             transition={{ delay: index * 0.1 }}
//             className="group"
//         >
//             <Card
//                 onClick={() => onView(paper)}
//                 className="overflow-hidden border-border/40 hover:border-primary/40 bg-card/40 backdrop-blur-md transition-all duration-300 shadow-sm hover:shadow-2xl hover:-translate-y-2 h-full flex flex-col rounded-[2.5rem] relative cursor-pointer"
//             >
//                 {/* Accent line on hover */}
//                 <motion.div
//                     className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-primary/40 to-accent/40"
//                     initial={{ opacity: 0 }}
//                     whileHover={{ opacity: 1 }}
//                     transition={{ duration: 0.3 }}
//                 />

//                 <CardHeader className="p-8 pb-4">
//                     <div className="flex justify-between items-start gap-4 mb-4">
//                         <motion.div
//                             className="w-14 h-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-inner"
//                             whileHover={{ scale: 1.05 }}
//                         >
//                             <FileText className="w-7 h-7" />
//                         </motion.div>

//                         {/* Menu Button */}
//                         <div className="relative">
//                             <motion.button
//                                 onClick={(e) => {
//                                     e.stopPropagation();
//                                     setShowMenu(!showMenu);
//                                 }}
//                                 whileHover={{ scale: 1.1 }}
//                                 whileTap={{ scale: 0.95 }}
//                                 className="p-2 rounded-xl hover:bg-muted/60 transition-colors opacity-0 group-hover:opacity-100"
//                             >
//                                 <MoreVertical className="w-4 h-4 text-muted-foreground" />
//                             </motion.button>

//                             {/* Dropdown Menu */}
//                             <AnimatePresence>
//                                 {showMenu && (
//                                     <motion.div
//                                         initial={{ opacity: 0, y: -10, scale: 0.95 }}
//                                         animate={{ opacity: 1, y: 0, scale: 1 }}
//                                         exit={{ opacity: 0, y: -10, scale: 0.95 }}
//                                         transition={{ duration: 0.2 }}
//                                         className="absolute right-0 top-10 z-50 w-48 bg-card border border-border/60 rounded-xl shadow-xl overflow-hidden"
//                                         onClick={(e) => e.stopPropagation()}
//                                     >
//                                         <button
//                                             onClick={(e) => {
//                                                 onDownload(paper.pdfUrl, e);
//                                                 setShowMenu(false);
//                                             }}
//                                             className="w-full px-4 py-2.5 text-left text-sm hover:bg-muted/60 flex items-center gap-2 transition-colors"
//                                         >
//                                             <Download className="w-4 h-4" /> Download
//                                         </button>
//                                         <button
//                                             onClick={(e) => {
//                                                 e.stopPropagation();
//                                                 const link = `${window.location.origin}/papers/${paper.id}`;
//                                                 navigator.clipboard.writeText(link);
//                                                 setShowMenu(false);
//                                             }}
//                                             className="w-full px-4 py-2.5 text-left text-sm hover:bg-muted/60 flex items-center gap-2 transition-colors border-t border-border/40"
//                                         >
//                                             <Copy className="w-4 h-4" /> Copy Link
//                                         </button>
//                                         <button
//                                             onClick={(e) => {
//                                                 onDelete(paper.id, e);
//                                                 setShowMenu(false);
//                                             }}
//                                             className="w-full px-4 py-2.5 text-left text-sm hover:bg-destructive/10 text-destructive flex items-center gap-2 transition-colors border-t border-border/40"
//                                         >
//                                             <Trash2 className="w-4 h-4" /> Delete
//                                         </button>
//                                     </motion.div>
//                                 )}
//                             </AnimatePresence>
//                         </div>

//                         {/* Badge */}
//                         <div className="bg-muted px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-muted-foreground border border-border/40">
//                             {paper.class} • {paper.subject}
//                         </div>
//                     </div>

//                     <div className="space-y-1.5">
//                         <h3 className="font-display font-black text-xl leading-tight line-clamp-2 group-hover:text-primary transition-colors pr-4">
//                             {paper.title}
//                         </h3>
//                         <p className="text-sm text-muted-foreground flex items-center gap-2 font-medium">
//                             <School className="w-4 h-4 text-primary/60" />
//                             {paper.schoolName}
//                         </p>
//                     </div>
//                 </CardHeader>

//                 <CardContent className="px-8 pb-8 pt-4 flex-1 flex flex-col">
//                     <div className="mt-4 flex flex-wrap gap-2 mb-6">
//                         <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary/50 text-[11px] font-bold text-muted-foreground">
//                             <Clock className="w-3.5 h-3.5" />
//                             {new Date(paper.createdAt).toLocaleDateString(undefined, {
//                                 month: "short",
//                                 day: "numeric",
//                             })}
//                         </div>
//                         {paper.isWatermarked && (
//                             <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 text-[11px] font-bold text-amber-600 border border-amber-500/20">
//                                 Free Version
//                             </div>
//                         )}
//                     </div>

//                     <div className="flex gap-2 mt-auto">
//                         <motion.button
//                             whileHover={{ scale: 1.02 }}
//                             whileTap={{ scale: 0.98 }}
//                             onClick={(e) => {
//                                 e.stopPropagation();
//                                 onView(paper);
//                             }}
//                             className="flex-1 px-4 py-3 rounded-2xl h-12 font-bold bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
//                         >
//                             <Eye className="w-4 h-4" />
//                             <span className="hidden sm:inline">View</span>
//                         </motion.button>

//                         <motion.button
//                             whileHover={{ scale: 1.02 }}
//                             whileTap={{ scale: 0.98 }}
//                             onClick={(e) => onDownload(paper.pdfUrl, e)}
//                             className="flex-1 px-4 py-3 rounded-2xl h-12 font-bold bg-primary text-white hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
//                         >
//                             <Download className="w-4 h-4" />
//                             <span className="hidden sm:inline">Download</span>
//                         </motion.button>
//                     </div>
//                 </CardContent>
//             </Card>
//         </motion.div>
//     );
// }

// function StatCard({
//     title,
//     value,
//     icon: Icon,
//     color,
//     bg,
//     delay = 0,
// }: any) {
//     return (
//         <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay }}
//         >
//             <Card className="rounded-[2rem] border-border/40 bg-card/30 backdrop-blur-sm p-6 hover:shadow-lg transition-shadow hover:-translate-y-1 group cursor-default">
//                 <div className="flex items-center gap-4">
//                     <motion.div
//                         whileHover={{ scale: 1.1 }}
//                         className={`w-14 h-14 rounded-2xl ${bg} ${color} flex items-center justify-center shadow-inner group-hover:shadow-lg transition-all`}
//                     >
//                         <Icon className="w-7 h-7" />
//                     </motion.div>
//                     <div>
//                         <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest leading-none mb-2">
//                             {title}
//                         </p>
//                         <h4 className="text-3xl font-black font-display tracking-tight leading-none">
//                             {value}
//                         </h4>
//                     </div>
//                 </div>
//             </Card>
//         </motion.div>
//     );
// }

// function ViewPaperModal({
//     paper,
//     isOpen,
//     onClose,
//     onDownload,
//     onCopyLink,
// }: {
//     paper: any;
//     isOpen: boolean;
//     onClose: () => void;
//     onDownload: (url: string) => void;
//     onCopyLink: () => void;
// }) {
//     return (
//         <AnimatePresence>
//             {isOpen && paper && (
//                 <>
//                     {/* Backdrop */}
//                     <motion.div
//                         initial={{ opacity: 0 }}
//                         animate={{ opacity: 1 }}
//                         exit={{ opacity: 0 }}
//                         onClick={onClose}
//                         className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
//                     />

//                     {/* Modal */}
//                     <motion.div
//                         initial={{ opacity: 0, scale: 0.95, y: 20 }}
//                         animate={{ opacity: 1, scale: 1, y: 0 }}
//                         exit={{ opacity: 0, scale: 0.95, y: 20 }}
//                         transition={{ type: "spring", damping: 20 }}
//                         className="fixed inset-0 z-50 flex items-center justify-center p-4"
//                         onClick={onClose}
//                     >
//                         <Card
//                             onClick={(e) => e.stopPropagation()}
//                             className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border-border/40 bg-card/95 backdrop-blur-md shadow-2xl"
//                         >
//                             {/* Header */}
//                             <div className="flex items-start justify-between p-8 border-b border-border/40 sticky top-0 bg-card/95 backdrop-blur">
//                                 <div>
//                                     <h2 className="text-2xl font-bold font-display mb-1">
//                                         {paper.title}
//                                     </h2>
//                                     <p className="text-sm text-muted-foreground">
//                                         {paper.schoolName}
//                                     </p>
//                                 </div>
//                                 <motion.button
//                                     whileHover={{ scale: 1.1 }}
//                                     whileTap={{ scale: 0.95 }}
//                                     onClick={onClose}
//                                     className="p-2 hover:bg-muted rounded-xl transition-colors"
//                                 >
//                                     <X className="w-5 h-5" />
//                                 </motion.button>
//                             </div>

//                             {/* Content */}
//                             <div className="p-8 space-y-6">
//                                 {/* Details Grid */}
//                                 <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
//                                     <DetailItem
//                                         label="Exam"
//                                         value={paper.examName}
//                                         icon={<FileText className="w-4 h-4" />}
//                                     />
//                                     <DetailItem
//                                         label="Class"
//                                         value={paper.class}
//                                         icon={<School className="w-4 h-4" />}
//                                     />
//                                     <DetailItem
//                                         label="Subject"
//                                         value={paper.subject}
//                                         icon={<BarChart3 className="w-4 h-4" />}
//                                     />
//                                     <DetailItem
//                                         label="Created"
//                                         value={new Date(paper.createdAt).toLocaleDateString()}
//                                         icon={<Calendar className="w-4 h-4" />}
//                                     />
//                                     <DetailItem
//                                         label="Questions"
//                                         value={paper.questionCount || "N/A"}
//                                         icon={<FileText className="w-4 h-4" />}
//                                     />
//                                     <DetailItem
//                                         label="Status"
//                                         value={paper.isWatermarked ? "Free" : "Premium"}
//                                         icon={<CheckCircle className="w-4 h-4" />}
//                                     />
//                                 </div>

//                                 {/* Description */}
//                                 {paper.description && (
//                                     <div className="bg-muted/30 rounded-xl p-4 border border-border/40">
//                                         <p className="text-sm text-muted-foreground">
//                                             {paper.description}
//                                         </p>
//                                     </div>
//                                 )}

//                                 {/* Stats */}
//                                 <div className="grid grid-cols-2 gap-4">
//                                     <StatBox label="Total Marks" value={paper.totalMarks || "—"} />
//                                     <StatBox label="Duration" value={paper.duration || "—"} />
//                                 </div>

//                                 {/* Actions */}
//                                 <div className="flex gap-3 pt-4 border-t border-border/40">
//                                     <motion.button
//                                         whileHover={{ scale: 1.02 }}
//                                         whileTap={{ scale: 0.98 }}
//                                         onClick={() => onDownload(paper.pdfUrl)}
//                                         className="flex-1 px-6 py-3 rounded-2xl font-bold bg-primary text-white hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
//                                     >
//                                         <Download className="w-4 h-4" />
//                                         Download PDF
//                                     </motion.button>
//                                     <motion.button
//                                         whileHover={{ scale: 1.02 }}
//                                         whileTap={{ scale: 0.98 }}
//                                         onClick={onCopyLink}
//                                         className="flex-1 px-6 py-3 rounded-2xl font-bold bg-primary/10 text-primary hover:bg-primary/20 transition-all flex items-center justify-center gap-2"
//                                     >
//                                         <Copy className="w-4 h-4" />
//                                         Copy Link
//                                     </motion.button>
//                                 </div>
//                             </div>
//                         </Card>
//                     </motion.div>
//                 </>
//             )}
//         </AnimatePresence>
//     );
// }

// function DeleteConfirmationModal({
//     isOpen,
//     onClose,
//     onConfirm,
//     paperTitle,
//     isLoading,
// }: {
//     isOpen: boolean;
//     onClose: () => void;
//     onConfirm: () => void;
//     paperTitle: string;
//     isLoading: boolean;
// }) {
//     return (
//         <AnimatePresence>
//             {isOpen && (
//                 <>
//                     {/* Backdrop */}
//                     <motion.div
//                         initial={{ opacity: 0 }}
//                         animate={{ opacity: 1 }}
//                         exit={{ opacity: 0 }}
//                         onClick={onClose}
//                         className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
//                     />

//                     {/* Modal */}
//                     <motion.div
//                         initial={{ opacity: 0, scale: 0.95, y: 20 }}
//                         animate={{ opacity: 1, scale: 1, y: 0 }}
//                         exit={{ opacity: 0, scale: 0.95, y: 20 }}
//                         transition={{ type: "spring", damping: 20 }}
//                         className="fixed inset-0 z-50 flex items-center justify-center p-4"
//                         onClick={onClose}
//                     >
//                         <Card
//                             onClick={(e) => e.stopPropagation()}
//                             className="w-full max-w-md rounded-3xl border-destructive/30 bg-card shadow-2xl"
//                         >
//                             <div className="p-8 text-center space-y-6">
//                                 {/* Icon */}
//                                 <motion.div
//                                     initial={{ scale: 0, rotate: -10 }}
//                                     animate={{ scale: 1, rotate: 0 }}
//                                     transition={{ type: "spring", damping: 15 }}
//                                     className="w-16 h-16 bg-destructive/10 rounded-2xl flex items-center justify-center mx-auto"
//                                 >
//                                     <AlertTriangle className="w-8 h-8 text-destructive" />
//                                 </motion.div>

//                                 {/* Text */}
//                                 <div>
//                                     <h3 className="text-xl font-bold mb-2">Delete Paper?</h3>
//                                     <p className="text-sm text-muted-foreground">
//                                         Are you sure you want to delete{" "}
//                                         <span className="font-semibold text-foreground">"{paperTitle}"</span>?
//                                         This action cannot be undone.
//                                     </p>
//                                 </div>

//                                 {/* Actions */}
//                                 <div className="flex gap-3 pt-4">
//                                     <motion.button
//                                         whileHover={{ scale: 1.02 }}
//                                         whileTap={{ scale: 0.98 }}
//                                         onClick={onClose}
//                                         disabled={isLoading}
//                                         className="flex-1 px-4 py-2.5 rounded-xl font-semibold bg-muted hover:bg-muted/80 transition-colors disabled:opacity-50"
//                                     >
//                                         Cancel
//                                     </motion.button>
//                                     <motion.button
//                                         whileHover={{ scale: 1.02 }}
//                                         whileTap={{ scale: 0.98 }}
//                                         onClick={onConfirm}
//                                         disabled={isLoading}
//                                         className="flex-1 px-4 py-2.5 rounded-xl font-semibold bg-destructive text-white hover:bg-destructive/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
//                                     >
//                                         {isLoading ? (
//                                             <>
//                                                 <Loader2 className="w-4 h-4 animate-spin" />
//                                                 Deleting...
//                                             </>
//                                         ) : (
//                                             <>
//                                                 <Trash2 className="w-4 h-4" />
//                                                 Delete
//                                             </>
//                                         )}
//                                     </motion.button>
//                                 </div>
//                             </div>
//                         </Card>
//                     </motion.div>
//                 </>
//             )}
//         </AnimatePresence>
//     );
// }

// function DetailItem({
//     label,
//     value,
//     icon,
// }: {
//     label: string;
//     value: string;
//     icon: React.ReactNode;
// }) {
//     return (
//         <div className="bg-muted/30 rounded-xl p-3 border border-border/40">
//             <div className="flex items-center gap-2 mb-1">
//                 <span className="text-muted-foreground">{icon}</span>
//                 <p className="text-xs font-semibold text-muted-foreground uppercase">
//                     {label}
//                 </p>
//             </div>
//             <p className="font-bold text-sm">{value}</p>
//         </div>
//     );
// }

// function StatBox({
//     label,
//     value,
// }: {
//     label: string;
//     value: string | number;
// }) {
//     return (
//         <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-xl p-4 border border-border/40">
//             <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">
//                 {label}
//             </p>
//             <p className="text-2xl font-black text-primary">{value}</p>
//         </div>
//     );
// }

// function EmptyState() {
//     return (
//         <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-border/50 rounded-[2.5rem] bg-muted/10"
//         >
//             <motion.div
//                 initial={{ scale: 0 }}
//                 animate={{ scale: 1 }}
//                 transition={{ delay: 0.1, type: "spring", damping: 15 }}
//                 className="w-20 h-20 rounded-3xl bg-muted flex items-center justify-center mb-6"
//             >
//                 <FileText className="w-10 h-10 text-muted-foreground/30" />
//             </motion.div>
//             <h3 className="text-2xl font-bold font-display text-foreground">
//                 No papers yet
//             </h3>
//             <p className="text-muted-foreground mt-2 max-w-sm text-center mb-10">
//                 You haven't generated any question papers yet. Create your first paper to
//                 get started!
//             </p>
//             <Link href="/create">
//                 <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
//                     <Button
//                         size="lg"
//                         className="rounded-2xl h-14 px-8 text-lg shadow-xl shadow-primary/20"
//                     >
//                         Create First Paper
//                     </Button>
//                 </motion.div>
//             </Link>
//         </motion.div>
//     );
// }



import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";
import {
    Loader2,
    Search,
    Filter,
    Download,
    Trash2,
    Plus,
    TrendingUp,
    BookOpen,
    Target,
    Calendar,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useDashboard, useDeletePaper } from "@/hooks/use-dashboard";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

// Colors for charts
const CHART_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

export default function ProfessionalDashboard() {
    const { user } = useAuth();
    const [, setLocation] = useLocation();
    const { toast } = useToast();

    // Filter states
    const [searchQuery, setSearchQuery] = useState("");
    const [filterType, setFilterType] = useState<"week" | "month" | "year" | "custom">("month");
    const [subjectFilter, setSubjectFilter] = useState("");
    const [classFilter, setClassFilter] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState(9);
    const [currentPage, setCurrentPage] = useState(1);

    // Delete modal
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedPaperForDelete, setSelectedPaperForDelete] = useState<any>(null);

    // Fetch dashboard data
    const {
        data: dashboardData,
        isLoading,
        updateFilters,
    } = useDashboard({
        filterType,
        subject: subjectFilter || undefined,
        class: classFilter || undefined,
        searchQuery: searchQuery || undefined,
        page: currentPage,
        limit: itemsPerPage,
    });

    const deleteMutation = useDeletePaper();

    if (!user) {
        setLocation("/auth");
        return null;
    }

    const papers = dashboardData?.papers || [];
    const stats = dashboardData?.stats || {};
    const total = dashboardData?.total || 0;
    const hasMore = dashboardData?.hasMore || false;

    // Handle delete
    const handleDelete = async () => {
        if (!selectedPaperForDelete) return;

        try {
            await deleteMutation.mutateAsync(selectedPaperForDelete.id);
            setDeleteModalOpen(false);
            setSelectedPaperForDelete(null);
            toast({
                title: "Deleted!",
                description: "Paper deleted successfully",
            });
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.message || "Failed to delete",
                variant: "destructive",
            });
        }
    };

    // Get unique subjects & classes for filters
    const uniqueSubjects = [...new Set((papers || []).map((p: any) => p.subject))];
    const uniqueClasses = [...new Set((papers || []).map((p: any) => p.class))];

    return (
        <Layout>
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-4xl font-bold mb-2">📊 Dashboard</h1>
                        <p className="text-muted-foreground">
                            Welcome back, <span className="font-semibold">{user.firstName || "Teacher"}</span>!
                            Here's your paper overview.
                        </p>
                    </div>
                    <Link href="/create">
                        <Button size="lg" className="gap-2">
                            <Plus className="w-4 h-4" /> New Paper
                        </Button>
                    </Link>
                </div>
            </motion.div>

            {/* Stats Cards */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
            >
                <StatsCard
                    label="Total Papers"
                    value={stats.totalPapers || 0}
                    icon={<BookOpen className="w-5 h-5" />}
                    color="bg-blue-500/10 text-blue-600"
                />
                <StatsCard
                    label="Total Questions"
                    value={stats.totalQuestions || 0}
                    icon={<Target className="w-5 h-5" />}
                    color="bg-green-500/10 text-green-600"
                />
                <StatsCard
                    label="Average Marks"
                    value={stats.avgMarks ? `${stats.avgMarks}` : "—"}
                    icon={<TrendingUp className="w-5 h-5" />}
                    color="bg-orange-500/10 text-orange-600"
                />
                <StatsCard
                    label="Credits Left"
                    value={user.credits || 0}
                    icon={<Calendar className="w-5 h-5" />}
                    color="bg-purple-500/10 text-purple-600"
                />
            </motion.div>

            {/* Charts Section */}
            {!isLoading && stats.weeklyCreation && stats.weeklyCreation.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8"
                >
                    {/* Weekly Trend Chart */}
                    <ChartCard title="📈 Weekly Trend">
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={stats.weeklyCreation}>
                                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                                <XAxis dataKey="date" stroke="currentColor" opacity={0.5} tick={{ fontSize: 12 }} />
                                <YAxis stroke="currentColor" opacity={0.5} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: "hsl(var(--card))",
                                        border: "1px solid hsl(var(--border))",
                                        borderRadius: "8px",
                                    }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="count"
                                    stroke="#3b82f6"
                                    strokeWidth={3}
                                    dot={{ fill: "#3b82f6", r: 5 }}
                                    activeDot={{ r: 7 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </ChartCard>

                    {/* Subject Distribution */}
                    {stats.subjectBreakdown && Object.keys(stats.subjectBreakdown).length > 0 && (
                        <ChartCard title="🎓 By Subject">
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={Object.entries(stats.subjectBreakdown).map(([name, value]) => ({
                                            name,
                                            value,
                                        }))}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, value }) => `${name}: ${value}`}
                                        outerRadius={100}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {Object.entries(stats.subjectBreakdown).map((_, index) => (
                                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    )}

                    {/* Class Distribution */}
                    {stats.classBreakdown && Object.keys(stats.classBreakdown).length > 0 && (
                        <ChartCard title="📚 By Class">
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart
                                    data={Object.entries(stats.classBreakdown).map(([name, value]) => ({
                                        name,
                                        value,
                                    }))}
                                >
                                    <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                                    <XAxis dataKey="name" stroke="currentColor" opacity={0.5} tick={{ fontSize: 12 }} />
                                    <YAxis stroke="currentColor" opacity={0.5} />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: "hsl(var(--card))",
                                            border: "1px solid hsl(var(--border))",
                                            borderRadius: "8px",
                                        }}
                                    />
                                    <Bar dataKey="value" fill="#10b981" />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    )}
                </motion.div>
            )}

            {/* Filters Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mb-8"
            >
                <Card className="p-6 border-border/40 bg-card/40">
                    <div className="flex items-center gap-2 mb-4">
                        <Filter className="w-5 h-5 text-primary" />
                        <h3 className="font-bold text-lg">Filters</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Search */}
                        <div>
                            <label className="text-xs font-semibold text-muted-foreground mb-2 block">
                                🔍 Search
                            </label>
                            <Input
                                placeholder="Search papers..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="h-10"
                            />
                        </div>

                        {/* Date Filter */}
                        <div>
                            <label className="text-xs font-semibold text-muted-foreground mb-2 block">
                                📅 Time Period
                            </label>
                            <select
                                value={filterType}
                                onChange={(e) => {
                                    setFilterType(e.target.value as any);
                                    setCurrentPage(1);
                                }}
                                className="w-full h-10 px-3 rounded-lg border border-border bg-card text-sm"
                            >
                                <option value="week">This Week</option>
                                <option value="month">This Month</option>
                                <option value="year">This Year</option>
                            </select>
                        </div>

                        {/* Subject Filter */}
                        <div>
                            <label className="text-xs font-semibold text-muted-foreground mb-2 block">
                                📖 Subject
                            </label>
                            <select
                                value={subjectFilter}
                                onChange={(e) => {
                                    setSubjectFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full h-10 px-3 rounded-lg border border-border bg-card text-sm"
                            >
                                <option value="">All Subjects</option>
                                {uniqueSubjects.map((subject) => (
                                    <option key={subject} value={subject}>
                                        {subject}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Class Filter */}
                        <div>
                            <label className="text-xs font-semibold text-muted-foreground mb-2 block">
                                👥 Class
                            </label>
                            <select
                                value={classFilter}
                                onChange={(e) => {
                                    setClassFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full h-10 px-3 rounded-lg border border-border bg-card text-sm"
                            >
                                <option value="">All Classes</option>
                                {uniqueClasses.map((cls) => (
                                    <option key={cls} value={cls}>
                                        {cls}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Items Per Page */}
                    <div className="mt-4 flex items-center gap-4">
                        <label className="text-xs font-semibold text-muted-foreground">Items per page:</label>
                        <select
                            value={itemsPerPage}
                            onChange={(e) => {
                                setItemsPerPage(parseInt(e.target.value));
                                setCurrentPage(1);
                            }}
                            className="h-9 px-3 rounded border border-border bg-card text-sm"
                        >
                            <option value={6}>6</option>
                            <option value={9}>9</option>
                            <option value={12}>12</option>
                            <option value={18}>18</option>
                        </select>
                    </div>
                </Card>
            </motion.div>

            {/* Papers Table/Grid */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
            >
                {isLoading ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                ) : papers.length === 0 ? (
                    <div className="text-center py-20 border-2 border-dashed rounded-2xl">
                        <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                        <p className="text-muted-foreground">No papers found</p>
                    </div>
                ) : (
                    <>
                        {/* Papers Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                            <AnimatePresence>
                                {papers.map((paper, idx) => (
                                    <motion.div
                                        key={paper.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -20 }}
                                        transition={{ delay: idx * 0.05 }}
                                    >
                                        <PaperCardUI
                                            paper={paper}
                                            onDelete={() => {
                                                setSelectedPaperForDelete(paper);
                                                setDeleteModalOpen(true);
                                            }}
                                        />
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>

                        {/* Pagination */}
                        {total > itemsPerPage && (
                            <div className="flex items-center justify-between border-t border-border/40 pt-6">
                                <div className="text-sm text-muted-foreground">
                                    Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                                    {Math.min(currentPage * itemsPerPage, total)} of {total}
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                        disabled={currentPage === 1}
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </Button>
                                    <Button variant="outline" size="sm" disabled>
                                        {currentPage}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage(currentPage + 1)}
                                        disabled={!hasMore}
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </motion.div>

            {/* Delete Modal */}
            <AnimatePresence>
                {deleteModalOpen && (
                    <DeleteModal
                        paper={selectedPaperForDelete}
                        onClose={() => {
                            setDeleteModalOpen(false);
                            setSelectedPaperForDelete(null);
                        }}
                        onConfirm={handleDelete}
                        isLoading={deleteMutation.isPending}
                    />
                )}
            </AnimatePresence>
        </Layout>
    );
}

// ── Components ──────────────────────────────────────────────────────────

function StatsCard({
    label,
    value,
    icon,
    color,
}: {
    label: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
}) {
    return (
        <motion.div whileHover={{ scale: 1.02 }}>
            <Card className={cn("p-6 border-border/40", color.replace("text", "bg").slice(0, -10))}>
                <div className="flex items-center gap-4">
                    <div className={cn("p-3 rounded-lg", color)}>{icon}</div>
                    <div>
                        <p className="text-xs font-semibold text-muted-foreground mb-1">{label}</p>
                        <p className="text-2xl font-bold">{value}</p>
                    </div>
                </div>
            </Card>
        </motion.div>
    );
}

function ChartCard({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <Card className="p-6 border-border/40 bg-card/40">
            <h3 className="font-bold text-lg mb-4">{title}</h3>
            {children}
        </Card>
    );
}

function PaperCardUI({
    paper,
    onDelete,
}: {
    paper: any;
    onDelete: () => void;
}) {
    return (
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Card className="p-6 border-border/40 bg-card/40 hover:shadow-lg transition-all cursor-pointer h-full">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <p className="text-xs text-muted-foreground font-semibold">
                            {paper.subject} • {paper.class}
                        </p>
                        <h3 className="font-bold text-lg line-clamp-2">{paper.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{paper.schoolName}</p>
                    </div>
                </div>

                <div className="flex gap-2 mt-4">
                    <Button
                        size="sm"
                        onClick={() => window.open(paper.pdfUrl, "_blank")}
                        className="flex-1 gap-2"
                    >
                        <Download className="w-4 h-4" /> Download
                    </Button>
                    <Button
                        size="sm"
                        variant="destructive"
                        onClick={onDelete}
                        className="gap-2"
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            </Card>
        </motion.div>
    );
}

function DeleteModal({
    paper,
    onClose,
    onConfirm,
    isLoading,
}: {
    paper: any;
    onClose: () => void;
    onConfirm: () => void;
    isLoading: boolean;
}) {
    return (
        <>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="fixed inset-0 bg-black/50 z-40"
            />
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="fixed inset-0 flex items-center justify-center z-50 p-4"
                onClick={onClose}
            >
                <Card onClick={(e) => e.stopPropagation()} className="w-full max-w-sm">
                    <div className="p-6 text-center space-y-4">
                        <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
                            <Trash2 className="w-6 h-6 text-destructive" />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg">Delete "{paper?.title}"?</h3>
                            <p className="text-sm text-muted-foreground mt-1">This cannot be undone.</p>
                        </div>
                        <div className="flex gap-3">
                            <Button variant="outline" onClick={onClose} disabled={isLoading} className="flex-1">
                                Cancel
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={onConfirm}
                                disabled={isLoading}
                                className="flex-1"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Deleting...
                                    </>
                                ) : (
                                    "Delete"
                                )}
                            </Button>
                        </div>
                    </div>
                </Card>
            </motion.div>
        </>
    );
}