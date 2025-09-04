import { useQuery } from '@tanstack/react-query';
import { MobileHeader } from '@/components/layout/mobile-header';
import { BottomNavigation } from '@/components/layout/bottom-navigation';
import { ProtectedRoute } from '@/components/layout/protected-route';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DollarSign, FileText, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import { useLocation } from 'wouter';

export default function Home() {
  const [, setLocation] = useLocation();

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/dashboard/stats'],
  });

  const { data: recentApplications } = useQuery({
    queryKey: ['/api/applications'],
  });

  const { data: recentPayments } = useQuery({
    queryKey: ['/api/payments'],
  });

  const activeApplications = (recentApplications || []).filter((app: any) => 
    ['awarded', 'negotiating'].includes(app.status)
  ).slice(0, 3);

  const pendingPayments = (recentPayments || []).filter((payment: any) => 
    payment.status === 'pending'
  ).slice(0, 3);

  const recentPaidPayments = (recentPayments || []).filter((payment: any) => 
    payment.status === 'paid'
  ).slice(0, 2);

  return (
    <ProtectedRoute requiresCreatorProfile>
      <div className="min-h-screen bg-background">
        <MobileHeader />
        
        <main className="pb-20">
          {/* Dashboard Overview */}
          <section className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">This Month</p>
                      <p className="text-2xl font-bold text-foreground" data-testid="text-monthly-earnings">
                        {statsLoading ? '...' : `$${(stats as any)?.thisMonthEarnings?.toFixed(0) || '0'}`}
                      </p>
                    </div>
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <DollarSign className="w-5 h-5 text-green-600" />
                    </div>
                  </div>
                  <div className="flex items-center mt-2">
                    <span className="text-xs text-green-600 font-medium">+12.5%</span>
                    <span className="text-xs text-muted-foreground ml-1">vs last month</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Active Campaigns</p>
                      <p className="text-2xl font-bold text-foreground" data-testid="text-active-campaigns">
                        {statsLoading ? '...' : (stats as any)?.activeCampaigns || '0'}
                      </p>
                    </div>
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                      <FileText className="w-5 h-5 text-purple-600" />
                    </div>
                  </div>
                  <div className="flex items-center mt-2">
                    <span className="text-xs text-amber-600 font-medium">
                      {activeApplications.length} due soon
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Quick Actions */}
          <section className="p-4">
            <div className="grid grid-cols-2 gap-4">
              <Button 
                variant="outline" 
                className="h-20 flex-col space-y-2"
                onClick={() => setLocation('/campaigns')}
                data-testid="button-explore-campaigns"
              >
                <TrendingUp className="w-6 h-6 text-primary" />
                <span>Explore Campaigns</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex-col space-y-2"
                onClick={() => setLocation('/profile')}
                data-testid="button-update-profile"
              >
                <FileText className="w-6 h-6 text-primary" />
                <span>Update Profile</span>
              </Button>
            </div>
          </section>

          {/* Active Campaigns */}
          <section className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-foreground">Active Campaigns</h2>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation('/campaigns?tab=active')}
                data-testid="button-view-all-campaigns"
              >
                View All
              </Button>
            </div>
            
            {activeApplications.length === 0 ? (
              <Card>
                <CardContent className="p-6 text-center">
                  <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No active campaigns yet</p>
                  <Button 
                    className="mt-4 gradient-bg hover:opacity-90"
                    onClick={() => setLocation('/campaigns')}
                  >
                    Explore Opportunities
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {activeApplications.map((application: any) => (
                  <Card key={application.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-medium text-foreground" data-testid={`text-application-title-${application.id}`}>
                            Campaign #{application.campaignId.slice(-6)}
                          </h3>
                          <p className="text-sm text-muted-foreground" data-testid={`text-application-status-${application.id}`}>
                            {application.status}
                          </p>
                        </div>
                        <Badge 
                          className={application.status === 'awarded' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'}
                        >
                          {application.status}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Due soon</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <DollarSign className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm font-medium text-foreground">
                              ${application.proposedPrice}
                            </span>
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          className="bg-primary text-primary-foreground hover:opacity-90"
                          data-testid={`button-manage-${application.id}`}
                        >
                          Manage
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* Payment Summary */}
          <section className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-foreground">Payments</h2>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation('/payments')}
                data-testid="button-view-all-payments"
              >
                View All
              </Button>
            </div>
            
            <Card>
              <CardContent className="p-4">
                <h3 className="font-medium text-foreground mb-3">Pending Payments</h3>
                {pendingPayments.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">No pending payments</p>
                ) : (
                  <div className="space-y-3">
                    {pendingPayments.map((payment: any) => (
                      <div key={payment.id} className="flex items-center justify-between py-2">
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                          <div>
                            <p className="font-medium text-foreground" data-testid={`text-pending-payment-${payment.id}`}>
                              Campaign #{payment.campaignId.slice(-6)}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Expected soon
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-foreground">${payment.netAmount}</p>
                          <p className="text-xs text-muted-foreground">Content Approved</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {recentPaidPayments.length > 0 && (
              <Card>
                <CardContent className="p-4">
                  <h3 className="font-medium text-foreground mb-3">Recent Payments</h3>
                  <div className="space-y-3">
                    {recentPaidPayments.map((payment: any) => (
                      <div key={payment.id} className="flex items-center justify-between py-2">
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <div>
                            <p className="font-medium text-foreground">
                              Campaign #{payment.campaignId.slice(-6)}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(payment.paidAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-foreground">${payment.netAmount}</p>
                          <p className="text-xs text-green-600">Paid</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </section>
        </main>

        <BottomNavigation />
      </div>
    </ProtectedRoute>
  );
}
