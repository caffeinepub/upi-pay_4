import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowDownLeft, ArrowUpRight, History } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import {
  type Transaction,
  Variant_sent_received,
  Variant_success_failed,
} from "../backend.d";
import { useAllTransactions } from "../hooks/useQueries";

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
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(Number(ts) / 1_000_000));
}

type Filter = "all" | "sent" | "received";

export default function Transactions() {
  const { data: transactions, isLoading } = useAllTransactions();
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = (transactions ?? []).filter((t) => {
    if (filter === "sent")
      return t.transactionType === Variant_sent_received.sent;
    if (filter === "received")
      return t.transactionType === Variant_sent_received.received;
    return true;
  });

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">
          Transaction History
        </h1>
        <span className="text-sm text-muted-foreground">
          {filtered.length} transactions
        </span>
      </div>

      <Tabs
        value={filter}
        onValueChange={(v) => setFilter(v as Filter)}
        className="mb-5"
      >
        <TabsList className="bg-muted/50">
          <TabsTrigger value="all" data-ocid="transactions.all.tab">
            All
          </TabsTrigger>
          <TabsTrigger value="sent" data-ocid="transactions.sent.tab">
            Sent
          </TabsTrigger>
          <TabsTrigger value="received" data-ocid="transactions.received.tab">
            Received
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        {isLoading ? (
          <div
            className="p-4 space-y-4"
            data-ocid="transactions.list.loading_state"
          >
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-40 mb-1.5" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="py-16 text-center"
            data-ocid="transactions.list.empty_state"
          >
            <History className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground font-medium">
              No transactions found
            </p>
            <p className="text-muted-foreground text-sm mt-1">
              Your payment history will appear here
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Party
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">
                  Type
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden sm:table-cell">
                  Date
                </th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((txn: Transaction, idx: number) => {
                const isReceived =
                  txn.transactionType === Variant_sent_received.received;
                const isSuccess = txn.status === Variant_success_failed.success;
                const counterparty = isReceived
                  ? txn.senderUpiId
                  : txn.recipientUpiId;
                return (
                  <motion.tr
                    key={String(txn.id)}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: idx * 0.03 }}
                    className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                    data-ocid={`transactions.item.${idx + 1}`}
                  >
                    <td className="px-5 py-3.5">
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
                        <span className="text-sm font-medium text-foreground truncate max-w-[140px]">
                          {counterparty}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 hidden md:table-cell">
                      <span className="text-sm text-muted-foreground">
                        {isReceived ? "Received" : "Sent"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge
                        className={`text-xs font-medium px-2 py-0.5 rounded-full border-0 ${
                          isSuccess
                            ? "bg-success-bg text-success"
                            : "bg-destructive/10 text-destructive"
                        }`}
                      >
                        {isSuccess ? "Success" : "Failed"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 hidden sm:table-cell">
                      <span className="text-xs text-muted-foreground">
                        {formatDate(txn.timestamp)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span
                        className={`text-sm font-semibold ${isReceived ? "text-success" : "text-foreground"}`}
                      >
                        {isReceived ? "+" : "-"}
                        {formatINR(txn.amount)}
                      </span>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
