import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";

// Pages
import Home from "@/pages/home";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Campaigns from "@/pages/campaigns";
import CampaignDetails from "@/pages/campaign-details";
import Payments from "@/pages/payments";
import Profile from "@/pages/profile";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, creator } = useAuth();

  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      {/* Protected routes */}
      {isAuthenticated && (
        <>
          <Route path="/" component={Home} />
          <Route path="/campaigns" component={Campaigns} />
          <Route path="/campaigns/:id" component={CampaignDetails} />
          <Route path="/payments" component={Payments} />
          <Route path="/profile" component={Profile} />
        </>
      )}
      
      {/* Redirect to login if not authenticated */}
      {!isAuthenticated && <Route path="/*" component={() => <Login />} />}
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const { isAuthenticated, token } = useAuth();

  // Set up axios defaults for authentication
  useEffect(() => {
    if (token) {
      // Configure default headers for API requests
      queryClient.setDefaultOptions({
        ...queryClient.getDefaultOptions(),
        queries: {
          ...queryClient.getDefaultOptions().queries,
          retry: (failureCount, error: any) => {
            if (error?.status === 401) {
              // Clear auth on 401
              useAuth.getState().logout();
              return false;
            }
            return failureCount < 3;
          }
        }
      });
    }
  }, [token]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
