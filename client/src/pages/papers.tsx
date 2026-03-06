import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Loader2,
    Search,
    Filter,
    Download,
    Trash2,
    Plus,
    BookOpen,
    ChevronLeft,
    ChevronRight,
    FileText,
    MoreVertical,
    Share2,
    Copy,
    School,
    Clock,
    Move,
    Check,
    Square,
    CheckSquare,
    XCircle,
    FolderPlus,
    FolderIcon
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
    useDashboard,
    useDeletePaper,
    useFolders,
    useCreateFolder,
    useMovePapers,
    useDeleteFolder
} from "@/hooks/use-dashboard";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
    DropdownMenuLabel
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

export default function PapersPage() {
    const { user } = useAuth();
    const [, setLocation] = useLocation();
    const { toast } = useToast();

    // Filter states
    const [searchQuery, setSearchQuery] = useState("");
    const [filterType, setFilterType] = useState<"week" | "month" | "year" | "custom">("month");
    const [subjectFilter, setSubjectFilter] = useState("");
    const [classFilter, setClassFilter] = useState("");
    const [folderFilter, setFolderFilter] = useState<string>("all");
    const [itemsPerPage, setItemsPerPage] = useState(12);
    const [currentPage, setCurrentPage] = useState(1);

    // Folder Creation State
    const [folderName, setFolderName] = useState("");
    const [folderSubject, setFolderSubject] = useState("");
    const [folderClass, setFolderClass] = useState("");
    const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);

    // Bulk Actions State
    const [selectedPaperIds, setSelectedPaperIds] = useState<Set<number>>(new Set());
    const isSelectionMode = selectedPaperIds.size > 0;

    // Fetch data
    const { data: dashboardData, isLoading } = useDashboard({
        filterType,
        subject: subjectFilter || undefined,
        class: classFilter || undefined,
        searchQuery: searchQuery || undefined,
        folderId: folderFilter === "all" ? undefined : parseInt(folderFilter),
        page: currentPage,
        limit: itemsPerPage,
    });

    const { data: folders = [], isLoading: isLoadingFolders } = useFolders();
    const createFolderMutation = useCreateFolder();
    const deleteFolderMutation = useDeleteFolder();
    const movePapersMutation = useMovePapers();
    const deleteMutation = useDeletePaper();

    // Delete modal
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedPaperForDelete, setSelectedPaperForDelete] = useState<any>(null);

    if (!user) {
        setLocation("/auth");
        return null;
    }

    const papers = dashboardData?.papers || [];
    const total = dashboardData?.total || 0;
    const hasMore = dashboardData?.hasMore || false;

    const handleCreateFolder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!folderName) return;

        try {
            await createFolderMutation.mutateAsync({
                name: folderName,
                subject: folderSubject,
                class: folderClass
            });
            setIsCreateFolderOpen(false);
            setFolderName("");
            setFolderSubject("");
            setFolderClass("");
            toast({ title: "Folder Created", description: `"${folderName}" is ready for organization.` });
        } catch (err: any) {
            toast({ title: "Error", description: err.message, variant: "destructive" });
        }
    };

    const handleDeletePaper = async () => {
        if (!selectedPaperForDelete && selectedPaperIds.size === 0) return;

        try {
            if (selectedPaperForDelete) {
                await deleteMutation.mutateAsync(selectedPaperForDelete.id);
            } else {
                // Bulk delete
                await Promise.all(Array.from(selectedPaperIds).map(id => deleteMutation.mutateAsync(id)));
                setSelectedPaperIds(new Set());
            }
            setDeleteModalOpen(false);
            setSelectedPaperForDelete(null);
            toast({ title: "Operation Successful", description: "Papers deleted successfully" });
        } catch (error: any) {
            toast({ title: "Error", description: error.message || "Failed to delete", variant: "destructive" });
        }
    };

    const togglePaperSelection = (id: number) => {
        const newSelection = new Set(selectedPaperIds);
        if (newSelection.has(id)) {
            newSelection.delete(id);
        } else {
            newSelection.add(id);
        }
        setSelectedPaperIds(newSelection);
    };

    const toggleSelectAll = () => {
        if (selectedPaperIds.size === papers.length) {
            setSelectedPaperIds(new Set());
        } else {
            setSelectedPaperIds(new Set(papers.map((p: any) => p.id)));
        }
    };

    const handleBulkMove = async (folderId: number | null) => {
        try {
            await movePapersMutation.mutateAsync({
                folderId,
                paperIds: Array.from(selectedPaperIds)
            });
            setSelectedPaperIds(new Set());
            toast({ title: "Moved!", description: `Successfully moved ${selectedPaperIds.size} papers.` });
        } catch (err: any) {
            toast({ title: "Error", description: err.message, variant: "destructive" });
        }
    };

    const handleDownloadFolder = (folderId: number, folderName: string) => {
        window.open(`/api/folders/${folderId}/download`, '_blank');
        toast({ title: "Download Started", description: `Preparing ZIP for ${folderName}...` });
    };

    const uniqueSubjects = [...new Set((papers || []).map((p: any) => p.subject))];
    const uniqueClasses = [...new Set((papers || []).map((p: any) => p.class))];

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-black font-display tracking-tight text-slate-900 mb-1">My Repository</h1>
                        <p className="text-slate-500 font-medium">Manage and organize all your generated question papers.</p>
                    </div>
                    <div className="flex gap-3 w-full md:w-auto">
                        <Dialog open={isCreateFolderOpen} onOpenChange={setIsCreateFolderOpen}>
                            <DialogTrigger asChild>
                                <Button variant="outline" className="flex-1 md:flex-none rounded-2xl font-bold h-12 px-6 gap-2 border-slate-200">
                                    <FolderPlus className="w-5 h-5 text-primary" />
                                    <span>New Folder</span>
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="rounded-[2rem] sm:max-w-[425px]">
                                <DialogHeader>
                                    <DialogTitle className="text-2xl font-black font-display">Create Folder</DialogTitle>
                                    <DialogDescription className="font-medium">Organize papers by class or subject.</DialogDescription>
                                </DialogHeader>
                                <form onSubmit={handleCreateFolder} className="space-y-4 py-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-slate-400">Folder Name</label>
                                        <Input value={folderName} onChange={(e) => setFolderName(e.target.value)} placeholder="e.g. Mid-Term 2024" className="rounded-xl h-12" required />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-xs font-black uppercase tracking-widest text-slate-400">Subject (Opt)</label>
                                            <Input value={folderSubject} onChange={(e) => setFolderSubject(e.target.value)} placeholder="Physics" className="rounded-xl h-12" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-black uppercase tracking-widest text-slate-400">Class (Opt)</label>
                                            <Input value={folderClass} onChange={(e) => setFolderClass(e.target.value)} placeholder="X-A" className="rounded-xl h-12" />
                                        </div>
                                    </div>
                                    <DialogFooter className="pt-4">
                                        <Button type="submit" disabled={createFolderMutation.isPending} className="w-full h-12 rounded-xl font-bold shadow-lg shadow-primary/20">
                                            {createFolderMutation.isPending ? <Loader2 className="animate-spin" /> : "Create Folder"}
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                        <Link href="/create" className="flex-1 md:flex-none">
                            <Button size="lg" className="w-full rounded-2xl shadow-xl shadow-primary/25 font-bold h-12 px-6 gap-2">
                                <Plus className="w-5 h-5 text-white" />
                                <span>New Paper</span>
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Folders Section */}
                {folders.length > 0 && (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between px-2">
                            <h2 className="text-sm font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                <FolderIcon className="w-4 h-4" /> Folders
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {folders.map((folder: any) => (
                                <Card
                                    key={folder.id}
                                    className={cn(
                                        "group p-5 border-slate-200/60 transition-all hover:shadow-lg hover:border-primary/30 cursor-pointer relative overflow-hidden rounded-2xl",
                                        folderFilter === folder.id.toString() ? "ring-2 ring-primary bg-primary/[0.02] border-primary/40" : "bg-white"
                                    )}
                                    onClick={() => setFolderFilter(folderFilter === folder.id.toString() ? "all" : folder.id.toString())}
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={cn(
                                            "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                                            folderFilter === folder.id.toString() ? "bg-primary text-white" : "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white"
                                        )}>
                                            <FolderIcon className="w-5 h-5 fill-current" />
                                        </div>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg">
                                                    <MoreVertical className="w-4 h-4 text-slate-400" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="rounded-xl p-1">
                                                <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => handleDownloadFolder(folder.id, folder.name)}>
                                                    <Download className="w-4 h-4" /> Download Folder
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem className="gap-2 cursor-pointer text-red-500" onClick={() => deleteFolderMutation.mutate(folder.id)}>
                                                    <Trash2 className="w-4 h-4" /> Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                    <div>
                                        <h3 className="font-black text-slate-900 group-hover:text-primary transition-colors">{folder.name}</h3>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">
                                            {folder.subject || 'All Subjects'} • {folder.class || 'General'}
                                        </p>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}
                {/* Bulk Actions Bar */}
                <AnimatePresence>
                    {isSelectionMode && (
                        <motion.div
                            initial={{ y: 50, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 50, opacity: 0 }}
                            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[150] w-[95%] max-w-2xl"
                        >
                            <Card className="p-4 bg-slate-900 border-slate-800 shadow-2xl rounded-[1.5rem] flex items-center justify-between gap-4">
                                <div className="flex items-center gap-4 px-2">
                                    <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary">
                                        <CheckSquare className="w-6 h-6" />
                                    </div>
                                    <div className="flex flex-col">
                                        <p className="text-white font-black text-sm">{selectedPaperIds.size} Selected</p>
                                        <button onClick={toggleSelectAll} className="text-[10px] text-slate-400 font-bold uppercase tracking-wider hover:text-white transition-colors text-left">
                                            {selectedPaperIds.size === papers.length ? "De-select All" : "Select All on Page"}
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-10 rounded-xl px-4 text-white hover:bg-white/10 font-bold gap-2">
                                                <Move className="w-4 h-4" /> Move
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="rounded-xl p-1 min-w-[200px] z-[200]">
                                            <DropdownMenuLabel className="text-[10px] font-black uppercase text-slate-400 px-3 py-2">Target Folder</DropdownMenuLabel>
                                            <DropdownMenuItem onClick={() => handleBulkMove(null)} className="rounded-lg gap-2 cursor-pointer">
                                                <div className="w-1.5 h-1.5 rounded-full bg-slate-300" /> Root Directory
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            {folders.map((f: any) => (
                                                <DropdownMenuItem key={f.id} onClick={() => handleBulkMove(f.id)} className="rounded-lg gap-2 cursor-pointer">
                                                    <FolderIcon className="w-3.5 h-3.5 text-primary fill-current" /> {f.name}
                                                </DropdownMenuItem>
                                            ))}
                                        </DropdownMenuContent>
                                    </DropdownMenu>

                                    <Button
                                        variant="ghost"
                                        className="h-10 rounded-xl px-4 text-red-400 hover:bg-red-500/10 hover:text-red-300 font-bold gap-2"
                                        onClick={() => {
                                            setSelectedPaperForDelete(null);
                                            setDeleteModalOpen(true);
                                        }}
                                    >
                                        <Trash2 className="w-4 h-4" /> Delete
                                    </Button>

                                    <div className="w-px h-6 bg-slate-800 mx-1" />

                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setSelectedPaperIds(new Set())}
                                        className="h-10 w-10 rounded-xl text-slate-400 hover:text-white"
                                    >
                                        <XCircle className="w-5 h-5" />
                                    </Button>
                                </div>
                            </Card>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Filters */}
                <Card className="p-6 border-slate-200/60 bg-white shadow-sm rounded-3xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Search & Filter</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <Input
                                    placeholder="Title, school, subject..."
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="pl-10 h-11 border-slate-200/60 rounded-xl bg-slate-50/50 focus:bg-white"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Active Folder</label>
                            <select
                                value={folderFilter}
                                onChange={(e) => {
                                    setFolderFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full h-11 px-4 rounded-xl border border-slate-200/60 bg-slate-50/50 font-bold text-sm outline-none focus:border-primary/50 transition-all cursor-pointer"
                            >
                                <option value="all">Total Repository</option>
                                {folders.map((f: any) => (
                                    <option key={f.id} value={f.id}>{f.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">By Subject</label>
                            <select
                                value={subjectFilter}
                                onChange={(e) => {
                                    setSubjectFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full h-11 px-4 rounded-xl border border-slate-200/60 bg-slate-50/50 font-bold text-sm outline-none focus:border-primary/50 transition-all"
                            >
                                <option value="">All Subjects</option>
                                {uniqueSubjects.map((subject) => (
                                    <option key={subject} value={subject}>{subject}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">By Class</label>
                            <select
                                value={classFilter}
                                onChange={(e) => {
                                    setClassFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full h-11 px-4 rounded-xl border border-slate-200/60 bg-slate-50/50 font-bold text-sm outline-none focus:border-primary/50 transition-all"
                            >
                                <option value="">All Classes</option>
                                {uniqueClasses.map((cls) => (
                                    <option key={cls} value={cls}>{cls}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </Card>

                {/* Papers View */}
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-32 space-y-4">
                        <div className="relative w-16 h-16">
                            <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
                            <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                        </div>
                        <p className="text-slate-500 font-bold animate-pulse">Scanning repository...</p>
                    </div>
                ) : papers.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-32 border-2 border-dashed border-slate-200 rounded-[2.5rem] bg-slate-50/50">
                        <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mb-6 shadow-xl border border-slate-100">
                            <FileText className="w-10 h-10 text-slate-300" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">No papers found</h3>
                        <p className="text-slate-500 text-center max-w-sm mb-8 font-medium">Try changing your filters or create a new paper to populate this area.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <AnimatePresence>
                            {papers.map((paper: any, idx: number) => (
                                <motion.div
                                    key={paper.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ delay: idx * 0.05 }}
                                >
                                    <PaperCard
                                        paper={paper}
                                        folders={folders}
                                        isSelected={selectedPaperIds.has(paper.id)}
                                        onSelect={() => togglePaperSelection(paper.id)}
                                        onMove={(folderId) => movePapersMutation.mutate({ folderId, paperIds: [paper.id] })}
                                        onDelete={() => {
                                            setSelectedPaperForDelete(paper);
                                            setDeleteModalOpen(true);
                                        }}
                                    />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}

                {/* Pagination */}
                {!isLoading && total > itemsPerPage && (
                    <div className="flex items-center justify-between pt-6 border-t border-slate-100 mt-4">
                        <p className="text-sm font-bold text-slate-500">
                            Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, total)} of {total}
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                className="rounded-xl h-10 w-10 p-0 border-slate-200"
                                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                disabled={currentPage === 1}
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </Button>
                            <div className="h-10 px-4 flex items-center justify-center bg-primary/5 text-primary rounded-xl font-black text-sm">
                                {currentPage}
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                className="rounded-xl h-10 w-10 p-0 border-slate-200"
                                onClick={() => setCurrentPage(currentPage + 1)}
                                disabled={!hasMore}
                            >
                                <ChevronRight className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            <AnimatePresence>
                {deleteModalOpen && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                            onClick={() => setDeleteModalOpen(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="bg-white rounded-[2rem] p-8 max-w-md w-full relative z-10 shadow-2xl border border-slate-100 text-center"
                        >
                            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <Trash2 className="w-8 h-8" />
                            </div>
                            <h3 className="text-2xl font-black text-slate-900 mb-2">Delete Paper?</h3>
                            <p className="text-slate-500 font-medium mb-8">Are you sure you want to delete <span className="text-slate-900 font-bold">"{selectedPaperForDelete?.title}"</span>?</p>
                            <div className="flex gap-3">
                                <Button variant="outline" className="flex-1 h-12 rounded-xl font-bold" onClick={() => setDeleteModalOpen(false)}>Cancel</Button>
                                <Button variant="destructive" className="flex-1 h-12 rounded-xl font-bold bg-red-500" onClick={handleDeletePaper} disabled={deleteMutation.isPending}>
                                    {deleteMutation.isPending ? <Loader2 className="animate-spin" /> : "Delete"}
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
}

function PaperCard({ paper, folders, isSelected, onSelect, onMove, onDelete }: { paper: any, folders: any[], isSelected: boolean, onSelect: () => void, onMove: (fid: number | null) => void, onDelete: () => void }) {
    const { toast } = useToast();

    const copyLink = (id: string) => {
        const url = `${window.location.origin}/papers/${id}`;
        navigator.clipboard.writeText(url);
        toast({ title: "Link Copied!", description: "Shared link copied to clipboard." });
    };

    return (
        <Card className={cn(
            "group relative bg-white border-slate-200/60 rounded-[2rem] p-6 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 h-full flex flex-col border-b-4",
            isSelected ? "ring-2 ring-primary border-b-primary shadow-xl" : "hover:border-b-primary/40 border-b-transparent"
        )}>
            <div className="flex justify-between items-start mb-6">
                <div onClick={onSelect} className="cursor-pointer">
                    <div className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500",
                        isSelected ? "bg-primary text-white scale-110 shadow-lg" : "bg-slate-50 text-slate-400 group-hover:bg-primary/10 group-hover:text-primary"
                    )}>
                        {isSelected ? <CheckSquare className="w-7 h-7" /> : <FileText className="w-7 h-7" />}
                    </div>
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-10 w-10 p-0 rounded-xl hover:bg-slate-50">
                            <MoreVertical className="w-5 h-5 text-slate-400" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="rounded-xl border-slate-200/60 shadow-xl p-1 min-w-[160px]">
                        <DropdownMenuItem className="rounded-lg gap-2 cursor-pointer" onClick={() => window.open(paper.pdfUrl, "_blank")}>
                            <Download className="w-4 h-4" /> Download PDF
                        </DropdownMenuItem>
                        <DropdownMenuItem className="rounded-lg gap-2 cursor-pointer" onClick={() => copyLink(paper.id)}>
                            <Copy className="w-4 h-4" /> Copy Link
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger className="rounded-lg gap-2 cursor-pointer">
                                <Move className="w-4 h-4" /> Move to Folder
                            </DropdownMenuSubTrigger>
                            <DropdownMenuSubContent className="rounded-xl p-1 min-w-[150px]">
                                <DropdownMenuItem onClick={() => onMove(null)} className="rounded-lg gap-2">
                                    <div className="w-2 h-2 rounded-full bg-slate-300" /> Root Directory
                                    {!paper.folderId && <Check className="ml-auto w-3 h-3 text-primary" />}
                                </DropdownMenuItem>
                                {folders.map((f: any) => (
                                    <DropdownMenuItem key={f.id} onClick={() => onMove(f.id)} className="rounded-lg gap-2">
                                        <FolderIcon className="w-3 h-3 text-primary fill-current" /> {f.name}
                                        {paper.folderId === f.id && <Check className="ml-auto w-3 h-3 text-primary" />}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>

                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="rounded-lg gap-2 cursor-pointer text-red-500" onClick={onDelete}>
                            <Trash2 className="w-4 h-4" /> Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2 mb-2">
                    <span className="px-2.5 py-1 rounded-lg bg-primary/5 text-primary text-[10px] font-black uppercase tracking-wider">{paper.class}</span>
                    <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-600 text-[10px] font-black uppercase tracking-wider">{paper.subject}</span>
                    {paper.folderId && (
                        <span className="px-2.5 py-1 rounded-lg bg-slate-900/5 text-slate-600 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                            <FolderIcon className="w-2.5 h-2.5" /> {folders.find((f: any) => f.id === paper.folderId)?.name}
                        </span>
                    )}
                </div>
                <h3 className="text-lg font-black font-display text-slate-900 group-hover:text-primary transition-colors line-clamp-2 leading-tight">{paper.title}</h3>
                <div className="flex items-center gap-2 text-slate-400">
                    <School className="w-3.5 h-3.5" />
                    <span className="text-xs font-bold text-slate-500 truncate">{paper.schoolName}</span>
                </div>
            </div>

            <div className="mt-8 pt-5 border-t border-slate-50 flex items-center justify-between text-slate-400">
                <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">
                        {new Date(paper.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 rounded-lg text-[10px] font-black uppercase tracking-widest text-primary hover:bg-primary/10"
                    onClick={() => window.open(paper.pdfUrl, "_blank")}
                >
                    Preview <ChevronRight className="ml-1 w-3 h-3" />
                </Button>
            </div>
        </Card>
    );
}
