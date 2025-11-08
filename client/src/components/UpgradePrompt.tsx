import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Crown, Zap } from "lucide-react";
import { useLocation } from "wouter";

interface UpgradePromptProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  limitType: "practice" | "gift";
  currentTier: string;
  limit: number;
}

const TIER_SUGGESTIONS = {
  practice: {
    free: {
      suggestedTier: "Peace+",
      icon: Zap,
      color: "text-blue-500",
      message: "You've reached your daily limit of 3 practice sessions.",
      benefit: "Upgrade to Peace+ for unlimited practice sessions!",
    },
  },
  gift: {
    free: {
      suggestedTier: "Peace+",
      icon: Zap,
      color: "text-blue-500",
      message: "You've reached your daily limit of 1 gift.",
      benefit: "Upgrade to Peace+ to send up to 5 gifts per day!",
    },
    peace_plus: {
      suggestedTier: "Pro Mind",
      icon: Crown,
      color: "text-purple-500",
      message: "You've reached your daily limit of 5 gifts.",
      benefit: "Upgrade to Pro Mind for unlimited gifts!",
    },
  },
};

export default function UpgradePrompt({
  open,
  onOpenChange,
  limitType,
  currentTier,
  limit,
}: UpgradePromptProps) {
  const [, setLocation] = useLocation();

  const suggestion =
    TIER_SUGGESTIONS[limitType][
      currentTier as keyof (typeof TIER_SUGGESTIONS)[typeof limitType]
    ] || TIER_SUGGESTIONS[limitType].free;

  const Icon = suggestion.icon;

  const handleUpgrade = () => {
    setLocation("/subscription");
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent data-testid="dialog-upgrade-prompt">
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className={`p-3 rounded-full bg-primary/10`}>
              <Icon className={`w-6 h-6 ${suggestion.color}`} />
            </div>
            <AlertDialogTitle>
              Upgrade to {suggestion.suggestedTier}
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="space-y-2 text-base">
            <p>{suggestion.message}</p>
            <p className="font-semibold text-foreground">
              {suggestion.benefit}
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-testid="button-upgrade-cancel">
            Maybe Later
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleUpgrade}
            data-testid="button-upgrade-view"
          >
            View Plans
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
