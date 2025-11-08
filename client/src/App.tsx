import { Switch, Route, Link, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Progress from "@/pages/Progress";
import { Button } from "@/components/ui/button";
import { Home as HomeIcon, TrendingUp } from "lucide-react";
import { useEffect } from "react";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/progress" component={Progress} />
      <Route component={NotFound} />
    </Switch>
  );
}

function Navigation() {
  const [location] = useLocation();

  return (
    <nav className="border-b border-border bg-card">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-center gap-2 h-14">
          <Link href="/">
            <Button
              variant={location === "/" ? "secondary" : "ghost"}
              size="sm"
              className="gap-2"
              data-testid="link-home"
            >
              <HomeIcon className="w-4 h-4" />
              Practice
            </Button>
          </Link>
          <Link href="/progress">
            <Button
              variant={location === "/progress" ? "secondary" : "ghost"}
              size="sm"
              className="gap-2"
              data-testid="link-progress"
            >
              <TrendingUp className="w-4 h-4" />
              Progress
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}

function App() {
  // Force dark mode
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          <Navigation />
          <Router />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
