import { useAuth } from "@/hooks/use-auth";
import { usePapers } from "@/hooks/use-papers";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, FileText, Download, Loader2, Sparkles, School } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Home() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { data: papers, isLoading: isPapersLoading } = usePapers();

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Marketing Landing Page (Not logged in)
  if (!user) {
    return (
      <Layout>
        <section className="py-12 md:py-24 lg:py-32 flex flex-col items-center text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 max-w-4xl"
          >
            <div className="inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold bg-secondary text-secondary-foreground shadow-sm">
              <Sparkles className="mr-2 h-4 w-4 text-accent" />
              For Teachers & Educators
            </div>
            
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl font-display">
              Turn Photos into <br/>
              <span className="text-gradient">Professional Question Papers</span>
            </h1>
            
            <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl leading-relaxed">
              Stop typing questions manually. Just snap a photo of your handwritten or printed questions, and we'll format them into a beautiful PDF in seconds.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
              <Button size="lg" variant="default" className="h-14 px-8 text-lg" onClick={() => window.location.href = "/api/login"}>
                Start Creating for Free
              </Button>
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg">
                View Sample Paper
              </Button>
            </div>
          </motion.div>

          {/* Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 w-full">
            <FeatureCard 
              icon={School} 
              title="School-Ready Format" 
              desc="Automatic headers, instructions, and standard formatting for exams." 
            />
            <FeatureCard 
              icon={Sparkles} 
              title="AI Text Extraction" 
              desc="Advanced OCR reads English and Hindi handwriting with high accuracy." 
            />
            <FeatureCard 
              icon={Download} 
              title="Instant PDF" 
              desc="Download print-ready PDFs instantly. No formatting headaches." 
            />
          </div>
        </section>
      </Layout>
    );
  }

  // Dashboard (Logged in)
  return (
    <Layout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Welcome back, {user.firstName || 'Teacher'}!</h1>
          <p className="text-muted-foreground mt-1">You have <strong className="text-primary">{user.credits} credits</strong> remaining.</p>
        </div>
        <Link href="/create">
          <Button size="lg" className="shadow-lg shadow-primary/20">
            <PlusCircle className="mr-2 h-5 w-5" />
            Create New Paper
          </Button>
        </Link>
      </div>

      {isPapersLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 rounded-2xl bg-muted/50 animate-pulse" />
          ))}
        </div>
      ) : papers?.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {papers?.map((paper) => (
            <PaperCard key={paper.id} paper={paper} />
          ))}
        </div>
      )}
    </Layout>
  );
}

function FeatureCard({ icon: Icon, title, desc }: any) {
  return (
    <Card className="bg-card border-border/50 shadow-sm hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 text-primary">
          <Icon className="w-6 h-6" />
        </div>
        <CardTitle className="font-display text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent className="text-muted-foreground leading-relaxed">
        {desc}
      </CardContent>
    </Card>
  );
}

function PaperCard({ paper }: { paper: any }) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="overflow-hidden border-border/50 hover:border-primary/50 transition-colors shadow-sm hover:shadow-lg h-full flex flex-col">
        <div className="h-2 bg-gradient-to-r from-primary to-accent" />
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-bold text-lg font-display line-clamp-1">{paper.title}</h3>
              <p className="text-sm text-muted-foreground">{paper.schoolName}</p>
            </div>
            <div className="px-2 py-1 rounded bg-secondary text-xs font-medium text-secondary-foreground">
              {paper.class} - {paper.subject}
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col justify-end pt-0">
          <div className="flex items-center gap-2 mt-4 text-sm text-muted-foreground mb-4">
            <FileText className="w-4 h-4" />
            <span>Created {new Date(paper.createdAt).toLocaleDateString()}</span>
          </div>
          <Button variant="outline" className="w-full mt-auto" onClick={() => window.open(paper.pdfUrl, '_blank')}>
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 border-2 border-dashed border-border rounded-3xl bg-muted/20">
      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
        <FileText className="w-8 h-8 text-muted-foreground/50" />
      </div>
      <h3 className="text-xl font-bold font-display text-foreground">No papers yet</h3>
      <p className="text-muted-foreground mt-2 max-w-sm text-center mb-8">
        You haven't generated any question papers yet. Upload your first set of questions to get started.
      </p>
      <Link href="/create">
        <Button size="lg">Create First Paper</Button>
      </Link>
    </div>
  );
}
