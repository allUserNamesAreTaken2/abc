import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { OtpInput } from '@/components/auth/otp-input';
import { useMutation } from '@tanstack/react-query';
import { authAPI } from '@/lib/auth';
import { useAuth } from '@/hooks/use-auth';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';

export default function Login() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const sendOtpMutation = useMutation({
    mutationFn: authAPI.sendOtp,
    onSuccess: () => {
      setOtpSent(true);
      toast({
        title: "OTP Sent",
        description: "Check your phone for the verification code.",
      });
    },
    onError: () => {
      toast({
        title: "Failed to Send OTP",
        description: "Please check your phone number and try again.",
        variant: "destructive",
      });
    }
  });

  const verifyOtpMutation = useMutation({
    mutationFn: ({ code }: { code: string }) => authAPI.verifyOtp(phoneNumber, code),
    onSuccess: (data) => {
      login(data.token, data.user, data.creator);
      if (data.hasCreatorProfile) {
        setLocation('/');
      } else {
        setLocation('/register');
      }
    },
    onError: () => {
      toast({
        title: "Invalid OTP",
        description: "The verification code is incorrect or expired.",
        variant: "destructive",
      });
    }
  });

  const handleSendOtp = () => {
    if (!phoneNumber || phoneNumber.length < 10) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid phone number.",
        variant: "destructive",
      });
      return;
    }
    sendOtpMutation.mutate(phoneNumber);
  };

  const handleVerifyOtp = (code: string) => {
    verifyOtpMutation.mutate({ code });
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-16 h-16 gradient-bg rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-primary-foreground font-bold text-xl">CH</span>
          </div>
          <CardTitle className="text-2xl" data-testid="text-login-title">
            Welcome to CreatorHub
          </CardTitle>
          <p className="text-muted-foreground">
            {otpSent ? 'Enter the 6-digit code sent to your phone' : 'Enter your phone number to get started'}
          </p>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {!otpSent ? (
            <>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  data-testid="input-phone"
                />
              </div>
              <Button 
                onClick={handleSendOtp}
                className="w-full gradient-bg hover:opacity-90"
                disabled={sendOtpMutation.isPending}
                data-testid="button-send-otp"
              >
                {sendOtpMutation.isPending ? 'Sending...' : 'Send OTP'}
              </Button>
            </>
          ) : (
            <>
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-4">
                    Code sent to {phoneNumber}
                  </p>
                  <OtpInput 
                    onComplete={handleVerifyOtp}
                    isLoading={verifyOtpMutation.isPending}
                  />
                </div>
                
                <div className="flex justify-center">
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setOtpSent(false);
                      setPhoneNumber('');
                    }}
                    data-testid="button-change-number"
                  >
                    Change Phone Number
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
