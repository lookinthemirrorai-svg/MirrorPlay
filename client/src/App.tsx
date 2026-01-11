import { Switch, Route, Link, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SpeedInsights } from "@vercel/speed-insights/react";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Progress from "@/pages/Progress";
import BestMoments from "@/pages/BestMoments";
import Gifts from "@/pages/Gifts";
import Subscription from "@/pages/Subscription";
import PeaceTokens from "@/pages/PeaceTokens";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Home as HomeIcon,
  TrendingUp,
  Award,
  Gift,
  Crown,
  Coins,
} from "lucide-react";
import { useEffect } from "react";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/progress" component={Progress} />
      <Route path="/best-moments" component={BestMoments} />
      <Route path="/gifts" component={Gifts} />
      <Route path="/subscription" component={Subscription} />
      <Route path="/peace-tokens" component={PeaceTokens} />
      <Route component={NotFound} />
    </Switch>
  );
}

function Navigation() {
  const [location] = useLocation();
  const { data: subscriptionData } = useQuery<{ tier: string }>({
    queryKey: ["/api/subscription"],
  });

  const tierBadgeColors = {
    free: "bg-muted text-muted-foreground",
    peace_plus: "bg-blue-500 text-white",
    pro_mind: "bg-purple-500 text-white",
  };

  const tierNames = {
    free: "Free",
    peace_plus: "Peace+",
    pro_mind: "Pro Mind",
  };

  const currentTier = subscriptionData?.tier || "free";

  return (
    <nav className="border-b border-border bg-card">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between gap-2 h-14">
          <div className="flex items-center gap-2">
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
            <Link href="/peace-tokens">
              <Button
                variant={location === "/peace-tokens" ? "secondary" : "ghost"}
                size="sm"
                className="gap-2"
                data-testid="link-peace-tokens"
              >
                <Coins className="w-4 h-4" />
                Peace Tokens
              </Button>
            </Link>
          </div>

          <Link href="/subscription">
            <Button
              variant={location === "/subscription" ? "secondary" : "ghost"}
              size="sm"
              className="gap-2"
              data-testid="link-subscription"
            >
              <Crown className="w-4 h-4" />
              <Badge
                className={
                  tierBadgeColors[currentTier as keyof typeof tierBadgeColors]
                }
                data-testid="badge-current-tier"
              >
                {tierNames[currentTier as keyof typeof tierNames]}
              </Badge>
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
        <SpeedInsights />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
