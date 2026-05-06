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
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">My Repository</h1>
                        <p className="text-slate-500 text-sm font-normal">Manage and organize all your generated question papers.</p>
                    </div>
                    <div className="flex gap-3 w-full md:w-auto ">
                        <Dialog open={isCreateFolderOpen} onOpenChange={setIsCreateFolderOpen}>
                            <DialogTrigger asChild>
                                <Button variant="outline" className="flex-1 md:flex-none rounded-lg font-semibold text-sm h-10 px-4 gap-2 border-slate-200">
                                    <FolderPlus className="w-4 h-4 text-primary" />
                                    <span>New Folder</span>
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="rounded-xl sm:max-w-[500px] px-2 py-2">
                                <DialogHeader>
                                    <DialogTitle className="text-xl font-bold">Create Folder</DialogTitle>
                                    <DialogDescription className="text-sm">Organize papers by class or subject.</DialogDescription>
                                </DialogHeader>
                                <form onSubmit={handleCreateFolder} className="space-y-4 py-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Folder Name</label>
                                        <Input value={folderName} onChange={(e) => setFolderName(e.target.value)} placeholder="e.g. Mid-Term 2024" className="rounded-lg h-10 text-sm" required />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Subject (Opt)</label>
                                            <Input value={folderSubject} onChange={(e) => setFolderSubject(e.target.value)} placeholder="Physics" className="rounded-lg h-10 text-sm" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Class (Opt)</label>
                                            <Input value={folderClass} onChange={(e) => setFolderClass(e.target.value)} placeholder="X-A" className="rounded-lg h-10 text-sm" />
                                        </div>
                                    </div>
                                    <DialogFooter className="pt-4">
                                        <Button type="submit" disabled={createFolderMutation.isPending} className="w-full h-10 rounded-lg font-semibold text-sm shadow-sm">
                                            {createFolderMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create Folder"}
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                        <Link href="/create" className="flex-1 md:flex-none">
                            <Button size="lg" className="w-full rounded-lg shadow-sm font-semibold text-sm h-10 px-4 gap-2">
                                <Plus className="w-4 h-4" />
                                <span>New Paper</span>
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Folders Section */}
                {folders.length > 0 && (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between px-2">
                            <h2 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                                <FolderIcon className="w-3 h-3" /> Folders
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {folders.map((folder: any) => (
                                <Card
                                    key={folder.id}
                                    className={cn(
                                        "group p-4 border-slate-200 transition-all hover:shadow-md cursor-pointer relative overflow-hidden rounded-xl",
                                        folderFilter === folder.id.toString() ? "ring-1 ring-primary bg-primary/[0.02] border-primary" : "bg-white"
                                    )}
                                    onClick={() => setFolderFilter(folderFilter === folder.id.toString() ? "all" : folder.id.toString())}
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div className={cn(
                                            "w-9 h-9 rounded-lg flex items-center justify-center transition-colors",
                                            folderFilter === folder.id.toString() ? "bg-primary text-white" : "bg-slate-100 text-slate-500 group-hover:bg-primary group-hover:text-white"
                                        )}>
                                            <FolderIcon className="w-4 h-4 fill-current" />
                                        </div>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                                <Button variant="ghost" size="sm" className="h-7 w-7 p-0 rounded-md">
                                                    <MoreVertical className="w-3.5 h-3.5 text-slate-400" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="rounded-lg p-1">
                                                <DropdownMenuItem className="gap-2 cursor-pointer text-xs" onClick={() => handleDownloadFolder(folder.id, folder.name)}>
                                                    <Download className="w-3.5 h-3.5" /> Download Folder
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem className="gap-2 cursor-pointer text-xs text-red-500" onClick={() => deleteFolderMutation.mutate(folder.id)}>
                                                    <Trash2 className="w-3.5 h-3.5" /> Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">{folder.name}</h3>
                                        <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-1">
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
                            <Card className="p-3 bg-slate-900 border-slate-800 shadow-xl rounded-xl flex items-center justify-between gap-4">
                                <div className="flex items-center gap-4 px-2">
                                    <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                                        <CheckSquare className="w-5 h-5" />
                                    </div>
                                    <div className="flex flex-col">
                                        <p className="text-white font-bold text-sm">{selectedPaperIds.size} Selected</p>
                                        <button onClick={toggleSelectAll} className="text-[10px] text-slate-500 font-bold uppercase tracking-wider hover:text-white transition-colors text-left">
                                            {selectedPaperIds.size === papers.length ? "De-select All" : "Select All"}
                                        </button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-9 rounded-lg px-3 text-white hover:bg-white/10 font-semibold text-xs gap-2">
                                                <Move className="w-3.5 h-3.5" /> Move
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="rounded-lg p-1 min-w-[180px] z-[200]">
                                            <DropdownMenuLabel className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-2">Target Folder</DropdownMenuLabel>
                                            <DropdownMenuItem onClick={() => handleBulkMove(null)} className="rounded-md gap-2 cursor-pointer text-xs">
                                                <div className="w-1.5 h-1.5 rounded-full bg-slate-300" /> Root Directory
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            {folders.map((f: any) => (
                                                <DropdownMenuItem key={f.id} onClick={() => handleBulkMove(f.id)} className="rounded-md gap-2 cursor-pointer text-xs">
                                                    <FolderIcon className="w-3 h-3 text-primary fill-current" /> {f.name}
                                                </DropdownMenuItem>
                                            ))}
                                        </DropdownMenuContent>
                                    </DropdownMenu>

                                    <Button
                                        variant="ghost"
                                        className="h-9 rounded-lg px-3 text-red-400 hover:bg-red-500/10 hover:text-red-300 font-semibold text-xs gap-2"
                                        onClick={() => {
                                            setSelectedPaperForDelete(null);
                                            setDeleteModalOpen(true);
                                        }}
                                    >
                                        <Trash2 className="w-3.5 h-3.5" /> Delete
                                    </Button>

                                    <div className="w-px h-5 bg-slate-800 mx-1" />

                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setSelectedPaperIds(new Set())}
                                        className="h-9 w-9 rounded-lg text-slate-500 hover:text-white"
                                    >
                                        <XCircle className="w-4 h-4" />
                                    </Button>
                                </div>
                            </Card>
                        </motion.div>
                    )}
                </AnimatePresence>
                {/* Filters */}
                <Card className="p-5 border-slate-200 bg-white shadow-sm rounded-xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">Search & Filter</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                                <Input
                                    placeholder="Title, school, subject..."
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="pl-9 h-10 border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white text-sm"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">Active Folder</label>
                            <select
                                value={folderFilter}
                                onChange={(e) => {
                                    setFolderFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50/50 font-semibold text-xs outline-none focus:border-primary/50 transition-all cursor-pointer"
                            >
                                <option value="all">Total Repository</option>
                                {folders.map((f: any) => (
                                    <option key={f.id} value={f.id}>{f.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">By Subject</label>
                            <select
                                value={subjectFilter}
                                onChange={(e) => {
                                    setSubjectFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50/50 font-semibold text-xs outline-none focus:border-primary/50 transition-all cursor-pointer"
                            >
                                <option value="">All Subjects</option>
                                {uniqueSubjects.map((subject) => (
                                    <option key={subject} value={subject}>{subject}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">By Class</label>
                            <select
                                value={classFilter}
                                onChange={(e) => {
                                    setClassFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50/50 font-semibold text-xs outline-none focus:border-primary/50 transition-all cursor-pointer"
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
                    <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed border-slate-100 rounded-xl bg-slate-50/50">
                        <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center mb-6 shadow-sm border border-slate-100">
                            <FileText className="w-8 h-8 text-slate-200" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-1">No papers found</h3>
                        <p className="text-slate-500 text-center max-w-xs mb-8 text-sm font-normal">Try changing your filters or create a new paper to populate this area.</p>
                    </div>
                ) : (
                    <Card className="overflow-hidden border-slate-200 bg-white shadow-sm rounded-xl">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-slate-100 bg-slate-50/50">
                                        <th className="p-4 w-12 text-center">
                                            <input
                                                type="checkbox"
                                                checked={papers.length > 0 && selectedPaperIds.size === papers.length}
                                                onChange={toggleSelectAll}
                                                className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary/20 accent-primary cursor-pointer"
                                            />
                                        </th>
                                        <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400">Paper Details</th>
                                        <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400">Subject & Class</th>
                                        <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400">Folder</th>
                                        <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400">Created At</th>
                                        <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {papers.map((paper: any) => {
                                        const isSelected = selectedPaperIds.has(paper.id);
                                        const folder = folders.find((f: any) => f.id === paper.folderId);
                                        return (
                                            <tr key={paper.id} className={cn("hover:bg-slate-50/50 transition-colors group", isSelected && "bg-primary/[0.01]")}>
                                                <td className="p-4 text-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={isSelected}
                                                        onChange={() => togglePaperSelection(paper.id)}
                                                        className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary/20 accent-primary cursor-pointer"
                                                    />
                                                </td>
                                                <td className="p-4 max-w-md">
                                                    <div className="flex flex-col">
                                                        <span className="font-semibold text-slate-900 group-hover:text-primary transition-colors text-sm line-clamp-1">
                                                            {paper.title}
                                                        </span>
                                                        <span className="text-xs text-slate-400 font-medium mt-0.5 flex items-center gap-1">
                                                            <School className="w-3 h-3" /> {paper.schoolName}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex items-center gap-2">
                                                        <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider">
                                                            {paper.subject}
                                                        </span>
                                                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-wider">
                                                            {paper.class}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    {folder ? (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 text-slate-600 text-[10px] font-bold uppercase tracking-wider border border-slate-200">
                                                            <FolderIcon className="w-3 h-3 text-primary fill-current" /> {folder.name}
                                                        </span>
                                                    ) : (
                                                        <span className="text-slate-400 text-xs font-normal">Root</span>
                                                    )}
                                                </td>
                                                <td className="p-4 text-slate-500 text-xs font-medium">
                                                    {new Date(paper.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </td>
                                                <td className="p-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 rounded-lg text-slate-400 hover:text-primary hover:bg-primary/5"
                                                            onClick={() => window.open(paper.pdfUrl, "_blank")}
                                                            title="Download PDF"
                                                        >
                                                            <Download className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 rounded-lg text-slate-400 hover:text-primary hover:bg-primary/5"
                                                            onClick={() => {
                                                                const url = `${window.location.origin}/papers/${paper.id}`;
                                                                navigator.clipboard.writeText(url);
                                                                toast({ title: "Link Copied!", description: "Shared link copied to clipboard." });
                                                            }}
                                                            title="Copy Link"
                                                        >
                                                            <Copy className="w-4 h-4" />
                                                        </Button>
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-slate-400 hover:text-slate-600">
                                                                    <MoreVertical className="w-4 h-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end" className="rounded-lg border-slate-200 shadow-xl p-1 min-w-[160px]">
                                                                <DropdownMenuSub>
                                                                    <DropdownMenuSubTrigger className="rounded-lg gap-2 cursor-pointer text-xs">
                                                                        <Move className="w-3.5 h-3.5" /> Move to Folder
                                                                    </DropdownMenuSubTrigger>
                                                                    <DropdownMenuSubContent className="rounded-xl p-1 min-w-[150px]">
                                                                        <DropdownMenuItem onClick={() => movePapersMutation.mutate({ folderId: null, paperIds: [paper.id] })} className="rounded-lg gap-2 text-xs">
                                                                            <div className="w-2 h-2 rounded-full bg-slate-300" /> Root Directory
                                                                            {!paper.folderId && <Check className="ml-auto w-3 h-3 text-primary" />}
                                                                        </DropdownMenuItem>
                                                                        {folders.map((f: any) => (
                                                                            <DropdownMenuItem key={f.id} onClick={() => movePapersMutation.mutate({ folderId: f.id, paperIds: [paper.id] })} className="rounded-lg gap-2 text-xs">
                                                                                <FolderIcon className="w-3 h-3 text-primary fill-current" /> {f.name}
                                                                                {paper.folderId === f.id && <Check className="ml-auto w-3 h-3 text-primary" />}
                                                                            </DropdownMenuItem>
                                                                        ))}
                                                                    </DropdownMenuSubContent>
                                                                </DropdownMenuSub>
                                                                <DropdownMenuSeparator />
                                                                <DropdownMenuItem
                                                                    className="rounded-lg gap-2 cursor-pointer text-xs text-red-500"
                                                                    onClick={() => {
                                                                        setSelectedPaperForDelete(paper);
                                                                        setDeleteModalOpen(true);
                                                                    }}
                                                                >
                                                                    <Trash2 className="w-3.5 h-3.5" /> Delete
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </Card>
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
                                className="rounded-lg h-9 w-9 p-0 border-slate-200 hover:bg-slate-50"
                                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                disabled={currentPage === 1}
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </Button>
                            <div className="h-9 px-3 flex items-center justify-center bg-slate-100 text-slate-900 rounded-lg font-bold text-xs border border-slate-200">
                                {currentPage}
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                className="rounded-lg h-9 w-9 p-0 border-slate-200 hover:bg-slate-50"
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
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="bg-white rounded-xl p-8 max-w-sm w-full relative z-10 shadow-2xl border border-slate-200 text-center"
                        >
                            <div className="w-14 h-14 bg-red-50 text-red-500 rounded-lg flex items-center justify-center mx-auto mb-6">
                                <Trash2 className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-2">Delete Paper?</h3>
                            <p className="text-slate-500 text-sm font-normal mb-8 leading-relaxed">Are you sure you want to delete <span className="text-slate-900 font-bold">"{selectedPaperForDelete?.title}"</span>?</p>
                            <div className="flex gap-3">
                                <Button variant="outline" className="flex-1 h-10 rounded-lg font-semibold text-sm" onClick={() => setDeleteModalOpen(false)}>Cancel</Button>
                                <Button variant="destructive" className="flex-1 h-10 rounded-lg font-semibold text-sm bg-red-600 hover:bg-red-700" onClick={handleDeletePaper} disabled={deleteMutation.isPending}>
                                    {deleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Delete"}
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
            "group relative bg-white border-slate-200 rounded-xl p-5 hover:shadow-md transition-all duration-300 h-full flex flex-col",
            isSelected ? "ring-2 ring-primary border-primary shadow-lg" : "hover:border-primary/40"
        )}>
            <div className="flex justify-between items-start mb-5">
                <div onClick={onSelect} className="cursor-pointer">
                    <div className={cn(
                        "w-12 h-12 rounded-lg flex items-center justify-center transition-all duration-300",
                        isSelected ? "bg-primary text-white scale-105 shadow-sm" : "bg-slate-100 text-slate-400 group-hover:bg-primary/10 group-hover:text-primary"
                    )}>
                        {isSelected ? <CheckSquare className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                    </div>
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0 rounded-md hover:bg-slate-100">
                            <MoreVertical className="w-4 h-4 text-slate-400" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="rounded-lg border-slate-200 shadow-xl p-1 min-w-[160px]">
                        <DropdownMenuItem className="rounded-md gap-2 cursor-pointer text-xs" onClick={() => window.open(paper.pdfUrl, "_blank")}>
                            <Download className="w-3.5 h-3.5" /> Download PDF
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
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[9px] font-bold uppercase tracking-wider">{paper.class}</span>
                    <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[9px] font-bold uppercase tracking-wider">{paper.subject}</span>
                    {paper.folderId && (
                        <span className="px-2 py-0.5 rounded-md bg-slate-50 text-slate-500 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 border border-slate-200">
                            <FolderIcon className="w-2.5 h-2.5" /> {folders.find((f: any) => f.id === paper.folderId)?.name}
                        </span>
                    )}
                </div>
                <h3 className="text-base font-bold text-slate-900 group-hover:text-primary transition-colors line-clamp-2 leading-snug">{paper.title}</h3>
                <div className="flex items-center gap-1.5 text-slate-400">
                    <School className="w-3 h-3" />
                    <span className="text-[11px] font-medium text-slate-500 truncate">{paper.schoolName}</span>
                </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        {new Date(paper.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 rounded-md text-[10px] font-bold uppercase tracking-wider text-primary hover:bg-primary/10 px-2"
                    onClick={() => window.open(paper.pdfUrl, "_blank")}
                >
                    Preview <ChevronRight className="ml-1 w-3 h-3" />
                </Button>
            </div>
        </Card>
    );
}
