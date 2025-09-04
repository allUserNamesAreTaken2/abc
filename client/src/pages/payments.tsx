import { useQuery } from '@tanstack/react-query';
import { MobileHeader } from '@/components/layout/mobile-header';
import { BottomNavigation } from '@/components/layout/bottom-navigation';
import { ProtectedRoute } from '@/components/layout/protected-route';
import { PaymentCard } from '@/components/payments/payment-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { DollarSign, Clock, CheckCircle, AlertCircle } from 'lucide-react';

export default function Payments() {
  const { data: payments, isLoading } = useQuery({
    queryKey: ['/api/payments'],
  });

  const { data: stats } = useQuery({
    queryKey: ['/api/dashboard/stats'],
  });

  const pendingPayments = (payments || []).filter((p: any) => p.status === 'pending');
  const processingPayments = (payments || []).filter((p: any) => p.status === 'processing');
  const paidPayments = (payments || []).filter((p: any) => p.status === 'paid');
  const failedPayments = (payments || []).filter((p: any) => p.status === 'failed');

  const totalEarnings = paidPayments.reduce((sum: number, payment: any) => 
    sum + parseFloat(payment.netAmount), 0
  );

  const pendingAmount = pendingPayments.reduce((sum: number, payment: any) => 
    sum + parseFloat(payment.netAmount), 0
  );

  if (isLoading) {
    return (
      <ProtectedRoute requiresCreatorProfile>
        <div className="min-h-screen bg-background">
          <MobileHeader />
          <main className="pb-20 p-4">
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-card rounded-xl p-4 border border-border">
                  <div className="animate-pulse">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          </main>
          <BottomNavigation />
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requiresCreatorProfile>
      <div className="min-h-screen bg-background">
        <MobileHeader />
        
        <main className="pb-20">
          {/* Payment Summary Cards */}
          <section className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Earnings</p>
                      <p className="text-2xl font-bold text-foreground" data-testid="text-total-earnings">
                        ${totalEarnings.toFixed(2)}
                      </p>
                    </div>
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Pending</p>
                      <p className="text-2xl font-bold text-foreground" data-testid="text-pending-amount">
                        ${pendingAmount.toFixed(2)}
                      </p>
                    </div>
                    <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                      <Clock className="w-5 h-5 text-amber-600" />
                    </div>
                  </div>
                  <div className="flex items-center mt-2">
                    <span className="text-xs text-amber-600 font-medium">
                      {pendingPayments.length} payments
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Payment History */}
          <section className="p-4">
            <Tabs defaultValue="pending" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="pending" className="text-xs" data-testid="tab-pending">
                  Pending
                  {pendingPayments.length > 0 && (
                    <Badge variant="secondary" className="ml-1 h-4 w-4 p-0 text-xs">
                      {pendingPayments.length}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="processing" className="text-xs" data-testid="tab-processing">
                  Processing
                </TabsTrigger>
                <TabsTrigger value="paid" className="text-xs" data-testid="tab-paid">
                  Paid
                </TabsTrigger>
                <TabsTrigger value="failed" className="text-xs" data-testid="tab-failed">
                  Failed
                </TabsTrigger>
              </TabsList>

              <TabsContent value="pending" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Pending Payments</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {pendingPayments.length === 0 ? (
                      <div className="text-center py-8">
                        <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No pending payments</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {pendingPayments.map((payment: any) => (
                          <PaymentCard
                            key={payment.id}
                            payment={payment}
                            campaignTitle={`Campaign #${payment.campaignId.slice(-6)}`}
                          />
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="processing" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Processing Payments</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {processingPayments.length === 0 ? (
                      <div className="text-center py-8">
                        <DollarSign className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No payments being processed</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {processingPayments.map((payment: any) => (
                          <PaymentCard
                            key={payment.id}
                            payment={payment}
                            campaignTitle={`Campaign #${payment.campaignId.slice(-6)}`}
                          />
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="paid" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Paid</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {paidPayments.length === 0 ? (
                      <div className="text-center py-8">
                        <CheckCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No completed payments yet</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {paidPayments.slice(0, 10).map((payment: any) => (
                          <PaymentCard
                            key={payment.id}
                            payment={payment}
                            campaignTitle={`Campaign #${payment.campaignId.slice(-6)}`}
                          />
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="failed" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Failed Payments</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {failedPayments.length === 0 ? (
                      <div className="text-center py-8">
                        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No failed payments</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {failedPayments.map((payment: any) => (
                          <PaymentCard
                            key={payment.id}
                            payment={payment}
                            campaignTitle={`Campaign #${payment.campaignId.slice(-6)}`}
                          />
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </section>
        </main>

        <BottomNavigation />
      </div>
    </ProtectedRoute>
  );
}
