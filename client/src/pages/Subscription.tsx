import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Crown, Sparkles, Zap } from "lucide-react";
import MirrorBackground from "@/components/MirrorBackground";
import { motion } from "framer-motion";

const TIER_FEATURES = {
  free: {
    name: "Free",
    price: "$0",
    icon: Sparkles,
    color: "text-muted-foreground",
    bgColor: "bg-muted/10",
    features: [
      "3 practice sessions per day",
      "1 gift per day",
      "Standard PP earning (1x)",
      "Basic challenges",
      "Streak protection (1 day)",
    ],
  },
  peace_plus: {
    name: "Peace+",
    price: "$4.99",
    period: "/month",
    icon: Zap,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    features: [
      "Unlimited practice sessions",
      "5 gifts per day",
      "Enhanced PP earning (1.5x)",
      "All challenges",
      "Streak protection (2 days)",
      "Priority analytics insights",
    ],
  },
  pro_mind: {
    name: "Pro Mind",
    price: "$9.99",
    period: "/month",
    icon: Crown,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    popular: true,
    features: [
      "Everything in Peace+",
      "Unlimited gifts",
      "Maximum PP earning (2x)",
      "Streak protection (3 days)",
      "Advanced vocal coaching",
      "Premium challenges",
      "Custom avatar generation",
      "Early access to new features",
    ],
  },
};

export default function Subscription() {
  const { data: subscriptionData } = useQuery({
    queryKey: ["/api/subscription"],
  });

  const currentTier = subscriptionData?.tier || "free";

  return (
    <div className="min-h-screen bg-background relative">
      <MirrorBackground />
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-2"
        >
          <h1 className="text-4xl font-semibold tracking-tight">
            Subscription Plans
          </h1>
          <p className="text-muted-foreground text-lg">
            Choose the plan that fits your practice journey
          </p>
        </motion.div>

        {subscriptionData?.usage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card data-testid="card-current-usage">
              <CardHeader>
                <CardTitle>Your Current Plan</CardTitle>
                <CardDescription>
                  You're on the{" "}
                  <strong>
                    {
                      TIER_FEATURES[currentTier as keyof typeof TIER_FEATURES]
                        .name
                    }
                  </strong>{" "}
                  plan
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      Practice Sessions Today
                    </p>
                    <p
                      className="text-2xl font-semibold"
                      data-testid="text-practices-used"
                    >
                      {subscriptionData.usage.practicesUsedToday} /{" "}
                      {subscriptionData.dailyPracticeLimit === -1
                        ? "∞"
                        : subscriptionData.dailyPracticeLimit}
                    </p>
                    {subscriptionData.usage.remainingPractices !== -1 && (
                      <p className="text-xs text-muted-foreground">
                        {subscriptionData.usage.remainingPractices} remaining
                      </p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      Gifts Sent Today
                    </p>
                    <p
                      className="text-2xl font-semibold"
                      data-testid="text-gifts-sent"
                    >
                      {subscriptionData.usage.giftsUsedToday} /{" "}
                      {subscriptionData.dailyGiftLimit === -1
                        ? "∞"
                        : subscriptionData.dailyGiftLimit}
                    </p>
                    {subscriptionData.usage.remainingGifts !== -1 && (
                      <p className="text-xs text-muted-foreground">
                        {subscriptionData.usage.remainingGifts} remaining
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {Object.entries(TIER_FEATURES).map(([tierKey, tier], index) => {
            const Icon = tier.icon;
            const isCurrentTier = tierKey === currentTier;

            return (
              <motion.div
                key={tierKey}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                data-testid={`card-tier-${tierKey}`}
              >
                <Card
                  className={`relative h-full border-2 ${
                    isCurrentTier ? "border-primary" : "border-border"
                  } ${tier.popular ? "shadow-lg" : ""}`}
                >
                  {tier.popular && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <Badge variant="default" className="px-3 py-1">
                        Most Popular
                      </Badge>
                    </div>
                  )}
                  {isCurrentTier && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <Badge variant="secondary" className="px-3 py-1">
                        Current Plan
                      </Badge>
                    </div>
                  )}

                  <CardHeader className="space-y-4 pt-8">
                    <div
                      className={`w-12 h-12 rounded-full ${tier.bgColor} flex items-center justify-center`}
                    >
                      <Icon className={`w-6 h-6 ${tier.color}`} />
                    </div>
                    <div>
                      <CardTitle className="text-2xl">{tier.name}</CardTitle>
                      <div className="mt-2 flex items-baseline gap-1">
                        <span className="text-4xl font-bold">{tier.price}</span>
                        {tier.period && (
                          <span className="text-muted-foreground">
                            {tier.period}
                          </span>
                        )}
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <ul className="space-y-3">
                      {tier.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <Button
                      className="w-full mt-6"
                      variant={isCurrentTier ? "secondary" : "default"}
                      disabled={isCurrentTier}
                      data-testid={`button-upgrade-${tierKey}`}
                    >
                      {isCurrentTier
                        ? "Current Plan"
                        : tierKey === "free"
                          ? "Downgrade"
                          : "Upgrade"}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-sm text-muted-foreground"
        >
          <p>
            Note: This is a demonstration of subscription tiers. Actual payment
            integration with Stripe is not implemented.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
