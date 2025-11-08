import { Switch, Route, Link, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Progress from "@/pages/Progress";
import BestMoments from "@/pages/BestMoments";
import Gifts from "@/pages/Gifts";
import { Button } from "@/components/ui/button";
import { Home as HomeIcon, TrendingUp, Award, Gift } from "lucide-react";
import { useEffect } from "react";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/progress" component={Progress} />
      <Route path="/best-moments" component={BestMoments} />
      <Route path="/gifts" component={Gifts} />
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
          <Link href="/gifts">
            <Button
              variant={location === "/gifts" ? "secondary" : "ghost"}
              size="sm"
              className="gap-2"
              data-testid="link-gifts"
            >
              <Gift className="w-4 h-4" />
              Gifts
            </Button>
          </Link>
          <Link href="/best-moments">
            <Button
              variant={location === "/best-moments" ? "secondary" : "ghost"}
              size="sm"
              className="gap-2"
              data-testid="link-best-moments"
            >
              <Award className="w-4 h-4" />
              Best Moments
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
    document.documentElement.classList.add("dark");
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
