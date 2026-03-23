import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useCreateOrUpdateUpiId } from "../hooks/useQueries";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function SetupUpiModal({ open, onClose }: Props) {
  const [displayName, setDisplayName] = useState("");
  const [upiHandle, setUpiHandle] = useState("");
  const mutation = useCreateOrUpdateUpiId();

  const upiId = upiHandle ? `${upiHandle}@upipay` : "";

  const handleSubmit = async () => {
    if (!displayName.trim() || !upiHandle.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      await mutation.mutateAsync({ displayName: displayName.trim(), upiId });
      toast.success("UPI ID created successfully!");
      onClose();
    } catch {
      toast.error("Failed to create UPI ID. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent
        className="sm:max-w-md"
        onInteractOutside={(e) => e.preventDefault()}
        data-ocid="setup_upi.dialog"
      >
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary" />
            </div>
            <DialogTitle className="text-xl font-bold">
              Set Up Your UPI ID
            </DialogTitle>
          </div>
          <DialogDescription>
            Create your unique UPI ID to start sending and receiving money
            instantly.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="displayName">Your Name</Label>
            <Input
              id="displayName"
              placeholder="e.g. Rahul Sharma"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              data-ocid="setup_upi.input"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="upiHandle">Choose UPI ID</Label>
            <div className="flex items-center">
              <Input
                id="upiHandle"
                placeholder="yourname"
                value={upiHandle}
                onChange={(e) =>
                  setUpiHandle(
                    e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ""),
                  )
                }
                className="rounded-r-none border-r-0"
              />
              <div className="h-10 px-3 flex items-center bg-muted border border-border rounded-r-md text-muted-foreground text-sm font-medium">
                @upipay
              </div>
            </div>
            {upiHandle && (
              <p className="text-xs text-muted-foreground">
                Your UPI ID will be:{" "}
                <span className="font-semibold text-secondary">{upiId}</span>
              </p>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button
            onClick={handleSubmit}
            disabled={mutation.isPending}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
            data-ocid="setup_upi.submit_button"
          >
            {mutation.isPending ? "Creating..." : "Create UPI ID"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
