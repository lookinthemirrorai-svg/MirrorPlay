import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Sparkles, Coins } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { StripeCheckout } from "@/components/StripeCheckout";

interface PTPackage {
  pt: number;
  price: number;
  bonus: number;
  bestValue?: boolean;
  ultimate?: boolean;
}

interface PTPackages {
  [key: string]: PTPackage;
}

interface PTTransaction {
  id: string;
  amount: number;
  reason: string;
  transactionType: string;
  createdAt: string;
}

export default function PeaceTokens() {
  const { toast } = useToast();
  const [selectedPackage, setSelectedPackage] = useState<{
    id: string;
    pkg: PTPackage;
  } | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  const { data: balanceData } = useQuery<{ peaceTokens: number }>({
    queryKey: ["/api/pt/balance"],
  });

  const { data: packagesData } = useQuery<PTPackages>({
    queryKey: ["/api/pt/packages"],
  });

  const { data: transactionsData } = useQuery<{
    transactions: PTTransaction[];
  }>({
    queryKey: ["/api/pt/transactions"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/pt/transactions?limit=10");
      return res.json();
    },
  });

  const createPaymentIntent = useMutation({
    mutationFn: async (packageId: string) => {
      const res = await apiRequest("POST", "/api/create-payment-intent", {
        packageId,
      });
      return res.json();
    },
    onSuccess: (data) => {
      setClientSecret(data.clientSecret);
    },
    onError: (error: any) => {
      toast({
        title: "Payment Error",
        description: error.message || "Failed to create payment",
        variant: "destructive",
      });
    },
  });

  const handlePurchase = (packageId: string, pkg: PTPackage) => {
    setSelectedPackage({ id: packageId, pkg });
    createPaymentIntent.mutate(packageId);
  };

  const handlePaymentSuccess = () => {
    setSelectedPackage(null);
    setClientSecret(null);
    queryClient.invalidateQueries({ queryKey: ["/api/pt/balance"] });
    queryClient.invalidateQueries({ queryKey: ["/api/pt/transactions"] });

    toast({
      title: "Purchase Successful!",
      description: "Peace Tokens have been added to your account.",
    });
  };

  const handleClose = () => {
    setSelectedPackage(null);
    setClientSecret(null);
  };

  const currentBalance = balanceData?.peaceTokens || 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-6xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-semibold mb-3 flex items-center justify-center gap-2">
            <Coins className="w-8 h-8 text-primary" />
            Peace Tokens
          </h1>
          <p className="text-muted-foreground text-lg mb-6">
            Unlock premium gifts, cosmetics, and exclusive features
          </p>

          <Card className="max-w-sm mx-auto">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">
                  Your Balance
                </p>
                <p
                  className="text-5xl font-semibold text-primary"
                  data-testid="text-pt-balance"
                >
                  {currentBalance.toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground mt-1">PT</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mb-12">
          <h2 className="text-2xl font-semibold mb-6 text-center">
            Purchase Peace Tokens
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {packagesData &&
              Object.entries(packagesData).map(([packageId, pkg]) => {
                const totalPT = Math.floor(pkg.pt * (1 + pkg.bonus / 100));
                const bonusPT = totalPT - pkg.pt;

                return (
                  <Card
                    key={packageId}
                    className={`relative ${pkg.bestValue || pkg.ultimate ? "border-primary border-2" : ""}`}
                    data-testid={`card-package-${packageId}`}
                  >
                    {pkg.bestValue && (
                      <Badge
                        className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary"
                        data-testid="badge-best-value"
                      >
                        <Sparkles className="w-3 h-3 mr-1" />
                        Best Value
                      </Badge>
                    )}
                    {pkg.ultimate && (
                      <Badge
                        className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-500 to-pink-500"
                        data-testid="badge-ultimate"
                      >
                        <Sparkles className="w-3 h-3 mr-1" />
                        Ultimate
                      </Badge>
                    )}

                    <CardHeader>
                      <CardTitle className="text-center text-3xl font-bold">
                        {totalPT.toLocaleString()}
                        <span className="text-sm font-normal text-muted-foreground ml-1">
                          PT
                        </span>
                      </CardTitle>
                      {bonusPT > 0 && (
                        <CardDescription className="text-center">
                          <span className="text-primary font-medium">
                            +{bonusPT.toLocaleString()} bonus
                          </span>
                          <br />
                          <span className="text-xs">({pkg.bonus}% extra)</span>
                        </CardDescription>
                      )}
                    </CardHeader>

                    <CardContent className="text-center">
                      <div className="text-4xl font-bold mb-2">
                        ${pkg.price.toFixed(2)}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        ${((pkg.price / totalPT) * 1000).toFixed(2)} per 1,000
                        PT
                      </p>
                    </CardContent>

                    <CardFooter>
                      <Button
                        className="w-full"
                        onClick={() => handlePurchase(packageId, pkg)}
                        disabled={createPaymentIntent.isPending}
                        data-testid={`button-purchase-${packageId}`}
                      >
                        {createPaymentIntent.isPending
                          ? "Processing..."
                          : "Purchase"}
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
          </div>
        </div>

        {transactionsData && transactionsData.transactions.length > 0 && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">Recent Transactions</h2>
            <Card>
              <CardContent className="p-0">
                <div className="divide-y">
                  {transactionsData.transactions.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between p-4"
                      data-testid={`transaction-${transaction.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-2 h-2 rounded-full ${transaction.amount > 0 ? "bg-green-500" : "bg-red-500"}`}
                        />
                        <div>
                          <p className="font-medium">{transaction.reason}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(
                              transaction.createdAt,
                            ).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div
                        className={`font-semibold ${transaction.amount > 0 ? "text-green-600" : "text-red-600"}`}
                      >
                        {transaction.amount > 0 ? "+" : ""}
                        {transaction.amount.toLocaleString()} PT
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <Dialog
        open={!!selectedPackage && !!clientSecret}
        onOpenChange={handleClose}
      >
        <DialogContent data-testid="dialog-checkout">
          <DialogHeader>
            <DialogTitle>Complete Purchase</DialogTitle>
            <DialogDescription>
              {selectedPackage && (
                <>
                  You're purchasing{" "}
                  {Math.floor(
                    selectedPackage.pkg.pt *
                      (1 + selectedPackage.pkg.bonus / 100),
                  ).toLocaleString()}{" "}
                  Peace Tokens for ${selectedPackage.pkg.price.toFixed(2)}
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          {clientSecret && selectedPackage && (
            <StripeCheckout
              clientSecret={clientSecret}
              packageId={selectedPackage.id}
              onSuccess={handlePaymentSuccess}
              onClose={handleClose}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
