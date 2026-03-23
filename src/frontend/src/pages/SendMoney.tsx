import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle,
  Loader2,
  Send,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useGetUserByUpiId, useSendMoney } from "../hooks/useQueries";

type Step = "form" | "confirm" | "success";

export default function SendMoney() {
  const [step, setStep] = useState<Step>("form");
  const [recipientUpiId, setRecipientUpiId] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [txnId, setTxnId] = useState<bigint | null>(null);

  const { data: recipientProfile, isFetching: lookingUp } =
    useGetUserByUpiId(recipientUpiId);
  const sendMoney = useSendMoney();
  const amountNum = Number.parseFloat(amount);

  const handleProceed = () => {
    if (!recipientUpiId.includes("@")) {
      toast.error("Enter a valid UPI ID (e.g. name@upipay)");
      return;
    }
    if (!amountNum || amountNum <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    setStep("confirm");
  };

  const handleConfirm = async () => {
    try {
      const id = await sendMoney.mutateAsync({
        recipientUpiId,
        amount: amountNum,
        note,
      });
      setTxnId(id);
      setStep("success");
    } catch {
      toast.error("Payment failed. Please try again.");
    }
  };

  const handleReset = () => {
    setStep("form");
    setRecipientUpiId("");
    setAmount("");
    setNote("");
    setTxnId(null);
  };

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-foreground mb-6">Send Money</h1>
      <AnimatePresence mode="wait">
        {step === "form" && (
          <motion.div
            key="form"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.25 }}
            className="bg-card rounded-2xl border border-border shadow-card p-6 space-y-5"
          >
            <div className="space-y-1.5">
              <Label htmlFor="upi-recipient">Recipient UPI ID</Label>
              <Input
                id="upi-recipient"
                placeholder="e.g. rahul@upipay"
                value={recipientUpiId}
                onChange={(e) =>
                  setRecipientUpiId(e.target.value.toLowerCase())
                }
                data-ocid="send.recipient.input"
              />
              {recipientUpiId.includes("@") && (
                <div className="flex items-center gap-2 mt-1.5">
                  {lookingUp ? (
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" /> Looking up...
                    </span>
                  ) : recipientProfile ? (
                    <span
                      className="text-xs text-success flex items-center gap-1"
                      data-ocid="send.recipient.success_state"
                    >
                      <User className="w-3 h-3" />{" "}
                      {recipientProfile.displayName}
                    </span>
                  ) : (
                    <span
                      className="text-xs text-destructive flex items-center gap-1"
                      data-ocid="send.recipient.error_state"
                    >
                      <AlertCircle className="w-3 h-3" /> UPI ID not found
                    </span>
                  )}
                </div>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="amount">Amount (₹)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="0.00"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                data-ocid="send.amount.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="note">Note (optional)</Label>
              <Textarea
                id="note"
                placeholder="Add a note for this payment"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                data-ocid="send.note.textarea"
              />
            </div>
            <Button
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-11 font-semibold"
              onClick={handleProceed}
              data-ocid="send.proceed.primary_button"
            >
              <Send className="mr-2 w-4 h-4" /> Pay Now
            </Button>
          </motion.div>
        )}

        {step === "confirm" && (
          <motion.div
            key="confirm"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            className="bg-card rounded-2xl border border-border shadow-card p-6 space-y-6"
            data-ocid="send.confirm.dialog"
          >
            <button
              type="button"
              onClick={() => setStep("form")}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center mx-auto mb-4">
                <Send className="w-7 h-7 text-secondary" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-1">
                Confirm Payment
              </h3>
              <p className="text-muted-foreground text-sm">
                Review the details before sending
              </p>
            </div>
            <div className="bg-muted/40 rounded-xl p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">To</span>
                <span className="text-sm font-semibold text-foreground">
                  {recipientUpiId}
                </span>
              </div>
              {recipientProfile && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Name</span>
                  <span className="text-sm text-foreground">
                    {recipientProfile.displayName}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Amount</span>
                <span className="text-lg font-bold text-foreground">
                  ₹{amountNum.toLocaleString("en-IN")}
                </span>
              </div>
              {note && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Note</span>
                  <span className="text-sm text-foreground">{note}</span>
                </div>
              )}
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setStep("form")}
                data-ocid="send.confirm.cancel_button"
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                onClick={handleConfirm}
                disabled={sendMoney.isPending}
                data-ocid="send.confirm.confirm_button"
              >
                {sendMoney.isPending ? (
                  <>
                    <Loader2 className="mr-2 w-4 h-4 animate-spin" /> Sending...
                  </>
                ) : (
                  "Confirm & Send"
                )}
              </Button>
            </div>
          </motion.div>
        )}

        {step === "success" && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, type: "spring", stiffness: 200 }}
            className="bg-card rounded-2xl border border-border shadow-card p-8 text-center"
            data-ocid="send.success.success_state"
          >
            <div className="w-20 h-20 rounded-full bg-success-bg flex items-center justify-center mx-auto mb-5">
              <CheckCircle className="w-10 h-10 text-success" />
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-2">
              Payment Sent!
            </h3>
            <p className="text-muted-foreground mb-1">
              ₹{amountNum.toLocaleString("en-IN")} sent to
            </p>
            <p className="font-semibold text-foreground mb-1">
              {recipientUpiId}
            </p>
            {txnId !== null && (
              <p className="text-xs text-muted-foreground mb-6">
                Transaction ID: {String(txnId)}
              </p>
            )}
            <Button
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8"
              onClick={handleReset}
              data-ocid="send.new_payment.primary_button"
            >
              New Payment
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
