import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Heart,
  Award,
  Zap,
  Gem,
  Gift,
  Send,
  Inbox,
  Sparkles,
} from "lucide-react";
import GiftModal from "@/components/GiftModal";
import UpgradePrompt from "@/components/UpgradePrompt";
import MirrorBackground from "@/components/MirrorBackground";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";

const GIFT_TYPES = {
  encouragement: {
    costPP: 50,
    name: "Encouragement",
    description: "Gives receiver +25 PP bonus",
    message: "You're making great progress!",
    icon: Heart,
    color: "text-pink-500",
    bgColor: "bg-pink-500/10",
  },
  affirmation: {
    costPP: 100,
    name: "Affirmation",
    description: "Unlocks 'Affirmed' badge",
    message: "Your growth is inspiring!",
    icon: Award,
    color: "text-yellow-500",
    bgColor: "bg-yellow-500/10",
  },
  growth_boost: {
    costPP: 200,
    name: "Growth Boost",
    description: "2x PP for next 3 sessions",
    message: "Keep leveling up!",
    icon: Zap,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
  },
  reflection_gem: {
    costPP: 150,
    name: "Reflection Gem",
    description: "Premium prompts for 24h",
    message: "Unlock deeper insights!",
    icon: Gem,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
  },
} as const;

type GiftType = keyof typeof GIFT_TYPES;

export default function Gifts() {
  const [selectedGiftType, setSelectedGiftType] = useState<
    GiftType | undefined
  >();
  const [modalOpen, setModalOpen] = useState(false);
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);
  const [limitReachedTier, setLimitReachedTier] = useState<string>("free");

  const { data: progress } = useQuery({
    queryKey: ["/api/progress"],
  });

  const { data: giftsReceivedData } = useQuery({
    queryKey: ["/api/gifts/received"],
  });

  const { data: giftsSentData } = useQuery({
    queryKey: ["/api/gifts/sent"],
  });

  const { data: subscriptionData } = useQuery<{
    tier: string;
    tierName: string;
    dailyGiftLimit: number;
    usage: {
      remainingGifts: number;
    };
  }>({
    queryKey: ["/api/subscription"],
  });

  const currentBalance = progress?.ppBalance || 0;
  const giftsReceived = giftsReceivedData?.gifts || [];
  const giftsSent = giftsSentData?.gifts || [];

  const handleSendGift = (giftType: GiftType) => {
    setSelectedGiftType(giftType);
    setModalOpen(true);
  };

  const handleLimitReached = (tier: string) => {
    setLimitReachedTier(tier);
    setShowUpgradePrompt(true);
  };

  return (
    <div className="min-h-screen bg-background relative">
      <MirrorBackground />
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-2"
        >
          <div className="flex items-center justify-center gap-2">
            <Gift className="w-8 h-8 text-primary" />
            <h1 className="text-4xl font-semibold tracking-tight">Gift Shop</h1>
          </div>
          <p className="text-muted-foreground">
            Send meaningful gifts to support your friends on their journey
          </p>
          <div className="flex items-center justify-center gap-2 pt-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-lg font-medium" data-testid="text-pp-balance">
              Your Balance:{" "}
              <span className="text-primary font-bold">
                {currentBalance} PP
              </span>
            </span>
          </div>
          {subscriptionData && (
            <div
              className="flex items-center justify-center gap-2 text-sm text-muted-foreground"
              data-testid="text-gift-limit"
            >
              <span>
                {subscriptionData.dailyGiftLimit === -1
                  ? `Unlimited gifts (${subscriptionData.tierName})`
                  : `${subscriptionData.usage.remainingGifts}/${subscriptionData.dailyGiftLimit} gifts remaining today (${subscriptionData.tierName})`}
              </span>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card data-testid="card-gift-shop">
            <CardHeader>
              <CardTitle>Available Gifts</CardTitle>
              <CardDescription>
                Choose a gift to send to someone special
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(GIFT_TYPES).map(([key, gift]) => {
                  const Icon = gift.icon;
                  const canAfford = currentBalance >= gift.costPP;

                  return (
                    <motion.div
                      key={key}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      data-testid={`card-gift-${key}`}
                    >
                      <Card className="border-primary/20 hover-elevate">
                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-start gap-3">
                            <div className={`p-3 rounded-full ${gift.bgColor}`}>
                              <Icon className={`w-6 h-6 ${gift.color}`} />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg">
                                {gift.name}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {gift.description}
                              </p>
                            </div>
                          </div>

                          <div className="text-xs italic text-muted-foreground pl-[52px]">
                            "{gift.message}"
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t">
                            <Badge variant="secondary" className="font-bold">
                              {gift.costPP} PP
                            </Badge>
                            <Button
                              size="sm"
                              onClick={() => handleSendGift(key as GiftType)}
                              disabled={!canAfford}
                              data-testid={`button-send-${key}`}
                            >
                              <Send className="w-4 h-4 mr-1" />
                              Send Gift
                            </Button>
                          </div>

                          {!canAfford && (
                            <div className="text-xs text-destructive">
                              Need {gift.costPP - currentBalance} more PP
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Tabs defaultValue="received" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="received" data-testid="tab-gifts-received">
                <Inbox className="w-4 h-4 mr-2" />
                Received ({giftsReceived.length})
              </TabsTrigger>
              <TabsTrigger value="sent" data-testid="tab-gifts-sent">
                <Send className="w-4 h-4 mr-2" />
                Sent ({giftsSent.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="received" className="mt-4">
              <Card data-testid="card-gifts-received-list">
                <CardHeader>
                  <CardTitle>Gifts Received</CardTitle>
                  <CardDescription>Gifts sent to you by others</CardDescription>
                </CardHeader>
                <CardContent>
                  {giftsReceived.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No gifts received yet
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {giftsReceived.map((gift: any) => {
                        const giftInfo = GIFT_TYPES[gift.kind as GiftType];
                        const Icon = giftInfo?.icon || Gift;

                        return (
                          <Card
                            key={gift.id}
                            className="border-primary/10"
                            data-testid={`gift-received-${gift.id}`}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-start gap-3">
                                <div
                                  className={`p-2 rounded-full ${giftInfo?.bgColor || "bg-primary/10"}`}
                                >
                                  <Icon
                                    className={`w-5 h-5 ${giftInfo?.color || "text-primary"}`}
                                  />
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center justify-between">
                                    <span className="font-semibold">
                                      {giftInfo?.name || gift.kind}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                      {formatDistanceToNow(
                                        new Date(gift.createdAt),
                                        { addSuffix: true },
                                      )}
                                    </span>
                                  </div>
                                  <div className="text-sm text-muted-foreground">
                                    From:{" "}
                                    <span className="font-medium">
                                      {gift.senderUsername || "Anonymous"}
                                    </span>
                                  </div>
                                  {gift.message && (
                                    <div className="text-sm mt-1 italic">
                                      "{gift.message}"
                                    </div>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="sent" className="mt-4">
              <Card data-testid="card-gifts-sent-list">
                <CardHeader>
                  <CardTitle>Gifts Sent</CardTitle>
                  <CardDescription>Gifts you've sent to others</CardDescription>
                </CardHeader>
                <CardContent>
                  {giftsSent.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No gifts sent yet
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {giftsSent.map((gift: any) => {
                        const giftInfo = GIFT_TYPES[gift.kind as GiftType];
                        const Icon = giftInfo?.icon || Gift;

                        return (
                          <Card
                            key={gift.id}
                            className="border-primary/10"
                            data-testid={`gift-sent-${gift.id}`}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-start gap-3">
                                <div
                                  className={`p-2 rounded-full ${giftInfo?.bgColor || "bg-primary/10"}`}
                                >
                                  <Icon
                                    className={`w-5 h-5 ${giftInfo?.color || "text-primary"}`}
                                  />
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center justify-between">
                                    <span className="font-semibold">
                                      {giftInfo?.name || gift.kind}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                      {formatDistanceToNow(
                                        new Date(gift.createdAt),
                                        { addSuffix: true },
                                      )}
                                    </span>
                                  </div>
                                  <div className="text-sm text-muted-foreground">
                                    To:{" "}
                                    <span className="font-medium">
                                      {gift.receiverUsername || "Anonymous"}
                                    </span>
                                  </div>
                                  {gift.message && (
                                    <div className="text-sm mt-1 italic">
                                      "{gift.message}"
                                    </div>
                                  )}
                                  <div className="text-xs text-muted-foreground mt-1">
                                    Cost: {giftInfo?.costPP || gift.costPP} PP
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>

      <GiftModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        selectedGiftType={selectedGiftType}
        currentBalance={currentBalance}
        onLimitReached={handleLimitReached}
      />

      <UpgradePrompt
        open={showUpgradePrompt}
        onOpenChange={setShowUpgradePrompt}
        limitType="gift"
        currentTier={limitReachedTier}
        limit={subscriptionData?.dailyGiftLimit || 1}
      />
    </div>
  );
}
