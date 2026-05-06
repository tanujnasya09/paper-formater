import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Switch as UISwitch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import CreatePaper from "@/pages/create-paper";
import Pricing from "@/pages/pricing";
import AuthPage from "@/pages/auth-page";
import Dashboard from "@/pages/dashboard";
import Papers from "@/pages/papers";
import Templates from "@/pages/templates";
import SettingsPage from "@/pages/settings";
import BillingPage from "@/pages/billing";
import BatchOCR from "./pages/batch-ocr";
import FeaturesPage from "@/pages/features";
import HowItWorksPage from "@/pages/how-it-works";
import PaymentPage from "@/pages/payment";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/papers" component={Papers} />
      <Route path="/templates" component={Templates} />
      <Route path="/batch-ocr" component={BatchOCR} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/create" component={CreatePaper} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/billing" component={BillingPage} />
      <Route path="/payment" component={PaymentPage} />
      <Route path="/settings" component={SettingsPage} />
      <Route path="/features" component={FeaturesPage} />
      <Route path="/how-it-works" component={HowItWorksPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
