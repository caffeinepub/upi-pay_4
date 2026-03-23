import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle, CreditCard, Loader2, User, Wallet } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useCreateOrUpdateUpiId, useMyProfile } from "../hooks/useQueries";

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function Settings() {
  const { data: profile, isLoading } = useMyProfile();
  const mutation = useCreateOrUpdateUpiId();

  const [displayName, setDisplayName] = useState("");
  const [upiHandle, setUpiHandle] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || "");
      setUpiHandle(profile.upiId?.replace("@upipay", "") || "");
    }
  }, [profile]);

  const handleSave = async () => {
    if (!displayName.trim() || !upiHandle.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      await mutation.mutateAsync({
        displayName: displayName.trim(),
        upiId: `${upiHandle}@upipay`,
      });
      setSaved(true);
      toast.success("Profile updated successfully!");
      setTimeout(() => setSaved(false), 3000);
    } catch {
      toast.error("Failed to update profile. Please try again.");
    }
  };

  if (isLoading) {
    return (
      <div
        className="p-6 flex items-center justify-center"
        data-ocid="settings.loading_state"
      >
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Settings</h1>

      {/* Balance card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-primary to-secondary rounded-2xl p-6 text-white shadow-card"
        data-ocid="settings.balance.panel"
      >
        <div className="flex items-center gap-3 mb-1">
          <Wallet className="w-5 h-5 text-white/70" />
          <p className="text-white/70 text-sm">Current Balance</p>
        </div>
        <p className="text-3xl font-bold">{formatINR(profile?.balance ?? 0)}</p>
        {profile?.upiId && (
          <p className="text-white/60 text-sm mt-2">{profile.upiId}</p>
        )}
      </motion.div>

      {/* Profile form */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-card rounded-2xl border border-border shadow-card p-6 space-y-5"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
            <User className="w-5 h-5 text-secondary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">
              Profile Information
            </h3>
            <p className="text-xs text-muted-foreground">
              Update your name and UPI ID
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="settings-name">Display Name</Label>
          <Input
            id="settings-name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your full name"
            data-ocid="settings.name.input"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="settings-upi">UPI ID</Label>
          <div className="flex items-center">
            <Input
              id="settings-upi"
              value={upiHandle}
              onChange={(e) =>
                setUpiHandle(
                  e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ""),
                )
              }
              placeholder="yourhandle"
              className="rounded-r-none border-r-0"
              data-ocid="settings.upi.input"
            />
            <div className="h-10 px-3 flex items-center bg-muted border border-border rounded-r-md text-muted-foreground text-sm font-medium">
              @upipay
            </div>
          </div>
        </div>

        <Button
          onClick={handleSave}
          disabled={mutation.isPending}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-11 font-semibold"
          data-ocid="settings.save.primary_button"
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="mr-2 w-4 h-4 animate-spin" /> Saving...
            </>
          ) : saved ? (
            <>
              <CheckCircle className="mr-2 w-4 h-4" /> Saved!
            </>
          ) : (
            "Save Changes"
          )}
        </Button>
      </motion.div>

      {/* Transaction summary */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18 }}
        className="bg-card rounded-2xl border border-border shadow-card p-6"
        data-ocid="settings.stats.panel"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-secondary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Account Summary</h3>
            <p className="text-xs text-muted-foreground">
              Your account at a glance
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-muted/40 rounded-xl p-4">
            <p className="text-xs text-muted-foreground mb-1">
              Total Transactions
            </p>
            <p className="text-xl font-bold text-foreground">
              {profile?.transactionIds?.length ?? 0}
            </p>
          </div>
          <div className="bg-muted/40 rounded-xl p-4">
            <p className="text-xs text-muted-foreground mb-1">UPI ID Status</p>
            <p className="text-sm font-semibold text-success">
              {profile?.upiId ? "Active" : "Not set"}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
