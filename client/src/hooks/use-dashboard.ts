import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { useToast } from "@/hooks/use-toast";

// Types
export interface DashboardFilters {
    startDate?: string;
    endDate?: string;
    filterType?: 'week' | 'month' | 'year' | 'custom';
    subject?: string;
    class?: string;
    searchQuery?: string;
    folderId?: number;
    page?: number;
    limit?: number;
}

export interface DashboardStats {
    totalPapers: number;
    totalQuestions: number;
    avgMarks: number | null;
    hoursSaved: number;
    subjectBreakdown: Record<string, number>;
    classBreakdown: Record<string, number>;
    weeklyCreation: Array<{ date: string; count: number }>;
    folderBreakdown?: Array<{ id: number | null; name: string; count: number; hoursSaved: number; }>;
}

export interface DashboardData {
    papers: any[];
    total: number;
    page: number;
    limit: number;
    hasMore: boolean;
    stats: DashboardStats;
}

// Main Hook
export function useDashboard(filters: DashboardFilters = {}) {
    const [localFilters, setLocalFilters] = useState<DashboardFilters>({
        filterType: 'month',
        page: 1,
        limit: 10,
        ...filters,
    });

    const query = useQuery({
        queryKey: ["dashboard", localFilters],
        queryFn: async () => {
            // ✅ BUILD PARAMS CORRECTLY
            const params = new URLSearchParams();

            // Add page and limit as numbers (convert if string)
            const page = typeof localFilters.page === 'string'
                ? parseInt(localFilters.page, 10)
                : (localFilters.page || 1);

            const limit = typeof localFilters.limit === 'string'
                ? parseInt(localFilters.limit, 10)
                : (localFilters.limit || 10);

            // Add all parameters
            params.append('page', page.toString());
            params.append('limit', limit.toString());

            if (localFilters.filterType) {
                params.append('filterType', localFilters.filterType);
            }
            if (localFilters.startDate) {
                params.append('startDate', localFilters.startDate);
            }
            if (localFilters.endDate) {
                params.append('endDate', localFilters.endDate);
            }
            if (localFilters.subject) {
                params.append('subject', localFilters.subject);
            }
            if (localFilters.class) {
                params.append('class', localFilters.class);
            }
            if (localFilters.searchQuery) {
                params.append('searchQuery', localFilters.searchQuery);
            }
            if (localFilters.folderId) {
                params.append('folderId', localFilters.folderId.toString());
            }

            console.log('Dashboard request:', `/api/papers/dashboard?${params.toString()}`);

            const response = await fetch(`/api/papers/dashboard?${params.toString()}`);

            if (!response.ok) {
                const error = await response.json();
                console.error('Dashboard error:', error);
                throw new Error(error.message || "Failed to fetch dashboard");
            }

            const data = await response.json();
            console.log('Dashboard data:', data);
            return data as DashboardData;
        },
        staleTime: 1000 * 60 * 5, // 5 minutes
    });

    const updateFilters = useCallback((newFilters: Partial<DashboardFilters>) => {
        setLocalFilters(prev => ({
            ...prev,
            ...newFilters,
            page: typeof newFilters.page === 'string'
                ? parseInt(newFilters.page, 10)
                : (newFilters.page || 1),
            limit: typeof newFilters.limit === 'string'
                ? parseInt(newFilters.limit, 10)
                : (newFilters.limit || 10),
        }));
    }, []);

    const setPage = useCallback((page: number) => {
        setLocalFilters(prev => ({
            ...prev,
            page: parseInt(String(page), 10)
        }));
    }, []);

    const resetFilters = useCallback(() => {
        setLocalFilters({
            filterType: 'month',
            page: 1,
            limit: 10,
        });
    }, []);

    return {
        ...query,
        filters: localFilters,
        updateFilters,
        setPage,
        resetFilters,
    };
}

// Delete Hook
export function useDeletePaper() {
    const queryClient = useQueryClient();
    const { toast } = useToast();

    return useMutation({
        mutationFn: async (paperId: number) => {
            const response = await fetch(`/api/papers/${paperId}`, {
                method: "DELETE",
            });
            if (!response.ok) throw new Error("Failed to delete paper");
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["dashboard"] });
            queryClient.invalidateQueries({ queryKey: ["papers"] });
            toast({
                title: "Paper Deleted",
                description: "Your paper has been deleted successfully.",
            });
        },
        onError: (error: any) => {
            toast({
                title: "Delete Failed",
                description: error.message || "Could not delete paper",
                variant: "destructive",
            });
        },
    });
}

// Update Hook
export function useUpdatePaper() {
    const queryClient = useQueryClient();
    const { toast } = useToast();

    return useMutation({
        mutationFn: async ({ paperId, ...updates }: { paperId: number;[key: string]: any }) => {
            const response = await fetch(`/api/papers/${paperId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updates),
            });
            if (!response.ok) throw new Error("Failed to update paper");
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["dashboard"] });
            queryClient.invalidateQueries({ queryKey: ["papers"] });
            toast({
                title: "Paper Updated",
                description: "Your paper has been updated successfully.",
            });
        },
        onError: (error: any) => {
            toast({
                title: "Update Failed",
                description: error.message || "Could not update paper",
                variant: "destructive",
            });
        },
    });
}

// Track View Hook
export function useTrackPaperView() {
    return useMutation({
        mutationFn: async (paperId: number) => {
            const response = await fetch(`/api/papers/${paperId}/view`, {
                method: "POST",
            });
            if (!response.ok) throw new Error("Failed to track view");
            return response.json();
        },
        onError: () => {
            // Silently fail for analytics
        },
    });
}

// Track Download Hook
export function useTrackPaperDownload() {
    return useMutation({
        mutationFn: async (paperId: number) => {
            const response = await fetch(`/api/papers/${paperId}/download`, {
                method: "POST",
            });
            if (!response.ok) throw new Error("Failed to track download");
            return response.json();
        },
        onError: () => {
            // Silently fail for analytics
        },
    });
}

// ── Folders ────────────────────────────────────────────────────────────

export function useFolders() {
    return useQuery({
        queryKey: ["folders"],
        queryFn: async () => {
            const res = await fetch("/api/folders");
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.message || "Failed to fetch folders");
            }
            return res.json();
        }
    });
}

export function useCreateFolder() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: { name: string; subject?: string; class?: string }) => {
            const res = await fetch("/api/folders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.message || "Failed to create folder");
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["folders"] });
        }
    });
}

export function useMovePapers() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ folderId, paperIds }: { folderId: number | null; paperIds: number[] }) => {
            const id = folderId === null ? "null" : folderId;
            const res = await fetch(`/api/folders/${id}/move-papers`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ paperIds })
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.message || "Failed to move papers");
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["dashboard"] });
            queryClient.invalidateQueries({ queryKey: ["papers"] });
        }
    });
}

export function useDeleteFolder() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (folderId: number) => {
            const res = await fetch(`/api/folders/${folderId}`, {
                method: "DELETE"
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.message || "Failed to delete folder");
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["folders"] });
            queryClient.invalidateQueries({ queryKey: ["dashboard"] });
        }
    });
}

// ── AI ────────────────────────────────────────────────────────────────

export function useRefineQuestion() {
    const { toast } = useToast();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: { text: string; difficulty: string; tone: string }) => {
            const res = await fetch("/api/ai/refine", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.message || "AI Refinement failed");
            }
            return res.json() as Promise<{ refinedText: string; remainingCredits: number }>;
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["/api/user"] }); // Update credits
            toast({
                title: "Question Refined!",
                description: "AI has enhanced your question. Check it out!",
            });
        },
        onError: (error: any) => {
            toast({
                title: "AI Error",
                description: error.message || "Failed to refine question",
                variant: "destructive",
            });
        }
    });
}