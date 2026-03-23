import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowDownLeft,
  ArrowUpRight,
  History,
  QrCode,
  Send,
} from "lucide-react";
import { motion } from "motion/react";
import type { AppPage } from "../App";
import {
  type Transaction,
  Variant_sent_received,
  Variant_success_failed,
} from "../backend.d";
import { useDashboardData, useMyProfile } from "../hooks/useQueries";

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(ts: bigint) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(Number(ts) / 1_000_000));
}

const quickActions = [
  {
    id: "send" as AppPage,
    icon: Send,
    label: "Send Money",
    color: "bg-blue-50 text-secondary",
  },
  {
    id: "scan" as AppPage,
    icon: QrCode,
    label: "Scan & Pay",
    color: "bg-green-50 text-success",
  },
  {
    id: "transactions" as AppPage,
    icon: History,
    label: "View History",
    color: "bg-orange-50 text-orange-600",
  },
];

interface Props {
  onNavigate: (page: AppPage) => void;
}

export default function Dashboard({ onNavigate }: Props) {
  const { data: dashboard, isLoading } = useDashboardData();
  const { data: profile } = useMyProfile();
  const displayName = profile?.displayName || "User";

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Welcome + Balance */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="bg-gradient-to-br from-primary to-secondary rounded-2xl p-7 text-white shadow-card"
        data-ocid="dashboard.panel"
      >
        <p className="text-white/70 text-sm mb-1">Welcome back,</p>
        <h2 className="text-2xl font-bold mb-6">{displayName} 👋</h2>
        <div>
          <p className="text-white/70 text-xs uppercase tracking-wider mb-1">
            Available Balance
          </p>
          {isLoading ? (
            <Skeleton
              className="h-10 w-48 bg-white/20"
              data-ocid="dashboard.balance.loading_state"
            />
          ) : (
            <p className="text-4xl font-bold tracking-tight">
              {formatINR(dashboard?.balance ?? 0)}
            </p>
          )}
          {profile?.upiId && (
            <p className="text-white/60 text-sm mt-2">{profile.upiId}</p>
          )}
        </div>
      </motion.div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Quick Actions
        </h3>
        <div className="grid grid-cols-3 gap-4">
          {quickActions.map((action, idx) => (
            <motion.button
              type="button"
              key={action.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.1 + idx * 0.08 }}
              onClick={() => onNavigate(action.id)}
              className="bg-card rounded-xl p-4 shadow-card hover:shadow-card-hover transition-all text-center border border-border"
              data-ocid={`dashboard.${action.id}.button`}
            >
              <div
                className={`w-12 h-12 rounded-full ${action.color} flex items-center justify-center mx-auto mb-3`}
              >
                <action.icon className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                {action.label}
              </p>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Recent Transactions */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Recent Transactions
          </h3>
          <button
            type="button"
            onClick={() => onNavigate("transactions")}
            className="text-secondary text-sm font-medium hover:underline"
            data-ocid="dashboard.transactions.link"
          >
            View all
          </button>
        </div>
        <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
          {isLoading ? (
            <div
              className="p-4 space-y-3"
              data-ocid="dashboard.transactions.loading_state"
            >
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-32 mb-1" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                  <Skeleton className="h-4 w-20" />
                </div>
              ))}
            </div>
          ) : !dashboard?.recentTransactions?.length ? (
            <div
              className="py-12 text-center"
              data-ocid="dashboard.transactions.empty_state"
            >
              <History className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">
                No transactions yet
              </p>
              <p className="text-muted-foreground text-xs mt-1">
                Your recent payments will appear here
              </p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Merchant
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden sm:table-cell">
                    Type
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {dashboard.recentTransactions
                  .slice(0, 5)
                  .map((txn: Transaction, idx: number) => (
                    <TxnRow key={String(txn.id)} txn={txn} index={idx + 1} />
                  ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

function TxnRow({ txn, index }: { txn: Transaction; index: number }) {
  const isReceived = txn.transactionType === Variant_sent_received.received;
  const isSuccess = txn.status === Variant_success_failed.success;
  const counterparty = isReceived ? txn.senderUpiId : txn.recipientUpiId;

  return (
    <tr
      className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
      data-ocid={`dashboard.transactions.item.${index}`}
    >
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${isReceived ? "bg-success-bg" : "bg-blue-50"}`}
          >
            {isReceived ? (
              <ArrowDownLeft className="w-4 h-4 text-success" />
            ) : (
              <ArrowUpRight className="w-4 h-4 text-secondary" />
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">
              {counterparty}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatDate(txn.timestamp)}
            </p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3 hidden sm:table-cell">
        <span className="text-sm text-muted-foreground">
          {isReceived ? "Received" : "Sent"}
        </span>
      </td>
      <td className="px-4 py-3">
        <Badge
          className={`text-xs font-medium px-2 py-0.5 rounded-full border-0 ${isSuccess ? "bg-success-bg text-success" : "bg-destructive/10 text-destructive"}`}
        >
          {isSuccess ? "Success" : "Failed"}
        </Badge>
      </td>
      <td className="px-4 py-3 text-right">
        <span
          className={`text-sm font-semibold ${isReceived ? "text-success" : "text-foreground"}`}
        >
          {isReceived ? "+" : "-"}
          {formatINR(txn.amount)}
        </span>
      </td>
    </tr>
  );
}
