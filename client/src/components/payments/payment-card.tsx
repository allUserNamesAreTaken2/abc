import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

interface PaymentCardProps {
  payment: {
    id: string;
    amount: string;
    netAmount: string;
    status: string;
    dueDate?: string;
    paidAt?: string;
    createdAt: string;
  };
  campaignTitle: string;
}

export function PaymentCard({ payment, campaignTitle }: PaymentCardProps) {
  const getStatusColor = () => {
    switch (payment.status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-amber-100 text-amber-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusDot = () => {
    switch (payment.status) {
      case 'paid':
        return 'bg-green-500';
      case 'pending':
        return 'bg-amber-500';
      case 'processing':
        return 'bg-blue-500';
      case 'failed':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getDateText = () => {
    if (payment.paidAt) {
      return formatDistanceToNow(new Date(payment.paidAt), { addSuffix: true });
    }
    if (payment.dueDate) {
      return `Due ${formatDistanceToNow(new Date(payment.dueDate), { addSuffix: true })}`;
    }
    return formatDistanceToNow(new Date(payment.createdAt), { addSuffix: true });
  };

  return (
    <div className="flex items-center justify-between py-2" data-testid={`payment-${payment.id}`}>
      <div className="flex items-center space-x-3">
        <div className={`w-2 h-2 rounded-full ${getStatusDot()}`}></div>
        <div>
          <p className="font-medium text-foreground" data-testid={`text-campaign-${payment.id}`}>
            {campaignTitle}
          </p>
          <p className="text-sm text-muted-foreground" data-testid={`text-date-${payment.id}`}>
            {getDateText()}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="font-medium text-foreground" data-testid={`text-amount-${payment.id}`}>
          ${payment.netAmount}
        </p>
        <Badge className={`text-xs ${getStatusColor()}`} data-testid={`badge-status-${payment.id}`}>
          {payment.status}
        </Badge>
      </div>
    </div>
  );
}
