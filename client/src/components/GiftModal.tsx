import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Award, Zap, Gem } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

const GIFT_TYPES = {
  encouragement: {
    costPP: 50,
    name: "Encouragement",
    description: "Gives +25 PP bonus",
    message: "You're making great progress!",
    icon: Heart,
    color: "text-pink-500",
  },
  affirmation: {
    costPP: 100,
    name: "Affirmation",
    description: "Unlocks 'Affirmed' badge",
    message: "Your growth is inspiring!",
    icon: Award,
    color: "text-yellow-500",
  },
  growth_boost: {
    costPP: 200,
    name: "Growth Boost",
    description: "2x PP for next 3 sessions",
    message: "Keep leveling up!",
    icon: Zap,
    color: "text-blue-500",
  },
  reflection_gem: {
    costPP: 150,
    name: "Reflection Gem",
    description: "Premium prompts for 24h",
    message: "Unlock deeper insights!",
    icon: Gem,
    color: "text-purple-500",
  },
};

interface GiftModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedGiftType?: keyof typeof GIFT_TYPES;
  currentBalance: number;
  onLimitReached?: (tier: string) => void;
}

export default function GiftModal({
  open,
  onOpenChange,
  selectedGiftType,
  currentBalance,
  onLimitReached,
}: GiftModalProps) {
  const [recipientUsername, setRecipientUsername] = useState("");
  const [personalMessage, setPersonalMessage] = useState("");
  const [sending, setSending] = useState(false);
  const { toast } = useToast();

  const giftType = selectedGiftType ? GIFT_TYPES[selectedGiftType] : null;
  const Icon = giftType?.icon;
  const canAfford = giftType ? currentBalance >= giftType.costPP : false;

  const handleSend = async () => {
    if (!recipientUsername.trim()) {
      toast({
        title: "Missing recipient",
        description: "Please enter a username",
        variant: "destructive",
      });
      return;
    }

    if (!selectedGiftType || !giftType) {
      toast({
        title: "Missing gift type",
        description: "Please select a gift type",
        variant: "destructive",
      });
      return;
    }

    if (!canAfford) {
      toast({
        title: "Insufficient PP",
        description: `You need ${giftType.costPP} PP but only have ${currentBalance} PP`,
        variant: "destructive",
      });
      return;
    }

    setSending(true);
    try {
      const response = await apiRequest("/api/gifts/send", {
        method: "POST",
        body: JSON.stringify({
          receiverUsername: recipientUsername.trim(),
          giftKind: selectedGiftType,
          message: personalMessage.trim() || undefined,
        }),
      });

      if (!response.ok) {
        const error = await response.json();

        // Check if this is a gift limit error (403)
        if (
          response.status === 403 &&
          error.upgradeRequired &&
          error.currentTier
        ) {
          onOpenChange(false);
          setRecipientUsername("");
          setPersonalMessage("");
          if (onLimitReached) {
            onLimitReached(error.currentTier);
          }
          return;
        }

        throw new Error(error.error || "Failed to send gift");
      }

      toast({
        title: "Gift sent! 🎁",
        description: `You sent ${giftType.name} to ${recipientUsername}`,
      });

      await queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
      await queryClient.invalidateQueries({ queryKey: ["/api/gifts/sent"] });
      await queryClient.invalidateQueries({ queryKey: ["/api/subscription"] });

      onOpenChange(false);
      setRecipientUsername("");
      setPersonalMessage("");
    } catch (error: any) {
      console.error("Send gift error:", error);
      toast({
        title: "Failed to send gift",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  if (!giftType || !Icon) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="modal-send-gift">
        <DialogHeader>
          <DialogTitle>Send {giftType.name}</DialogTitle>
          <DialogDescription>
            Gift someone special to help them on their journey
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <Card className="border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div
                  className={`p-2 rounded-full bg-primary/10 ${giftType.color}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="font-semibold">{giftType.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {giftType.description}
                  </div>
                  <div className="text-xs italic text-muted-foreground">
                    "{giftType.message}"
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t flex items-center justify-between">
                <span className="text-sm font-medium">Cost:</span>
                <span
                  className={`font-bold ${canAfford ? "text-primary" : "text-destructive"}`}
                >
                  {giftType.costPP} PP
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Your balance:</span>
                <span>{currentBalance} PP</span>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-2">
            <Label htmlFor="recipient" data-testid="label-recipient">
              Recipient Username
            </Label>
            <Input
              id="recipient"
              data-testid="input-recipient-username"
              placeholder="Enter username"
              value={recipientUsername}
              onChange={(e) => setRecipientUsername(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message" data-testid="label-personal-message">
              Personal Message (Optional)
            </Label>
            <Textarea
              id="message"
              data-testid="input-personal-message"
              placeholder="Add a personal note..."
              value={personalMessage}
              onChange={(e) => setPersonalMessage(e.target.value)}
              rows={3}
            />
          </div>

          {!canAfford && (
            <div
              className="text-sm text-destructive"
              data-testid="text-insufficient-pp"
            >
              You need {giftType.costPP - currentBalance} more PP to send this
              gift
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-cancel-gift"
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSend}
            disabled={sending || !canAfford || !recipientUsername.trim()}
            data-testid="button-send-gift"
            className="flex-1"
          >
            {sending ? "Sending..." : `Send Gift (${giftType.costPP} PP)`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
