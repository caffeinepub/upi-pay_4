import { Button } from "@/components/ui/button";
import { AlertTriangle, Camera, CheckCircle, QrCode } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { AppPage } from "../App";
import { useQRScanner } from "../qr-code/useQRScanner";

interface UPIData {
  pa?: string; // payee address (UPI ID)
  pn?: string; // payee name
  am?: string; // amount
}

function parseUPIQR(data: string): UPIData | null {
  try {
    if (!data.startsWith("upi://pay")) return null;
    const url = new URL(data);
    return {
      pa: url.searchParams.get("pa") ?? undefined,
      pn: url.searchParams.get("pn") ?? undefined,
      am: url.searchParams.get("am") ?? undefined,
    };
  } catch {
    return null;
  }
}

interface Props {
  onNavigate: (page: AppPage) => void;
}

export default function ScanPay({ onNavigate }: Props) {
  const videoContainerRef = useRef<HTMLDivElement>(null);
  const [scannedData, setScannedData] = useState<UPIData | null>(null);
  const [rawResult, setRawResult] = useState("");

  const scanner = useQRScanner({
    facingMode: "environment",
    scanInterval: 200,
  });

  useEffect(() => {
    if (scanner.videoRef.current && videoContainerRef.current) {
      scanner.videoRef.current.className = "w-full h-full object-cover";
      videoContainerRef.current.appendChild(scanner.videoRef.current);
    }
  }, [scanner.videoRef]);

  useEffect(() => {
    if (scanner.qrResults.length > 0) {
      const latest = scanner.qrResults[0];
      if (latest.data !== rawResult) {
        setRawResult(latest.data);
        const parsed = parseUPIQR(latest.data);
        if (parsed?.pa) {
          setScannedData(parsed);
          scanner.stopScanning();
          toast.success("QR code scanned successfully!");
        } else {
          toast.error("Not a valid UPI QR code");
        }
      }
    }
  }, [scanner.qrResults, rawResult, scanner]);

  const handleProceedToSend = () => {
    if (!scannedData?.pa) return;
    // Store data for send page via URL params or session
    sessionStorage.setItem(
      "scanPayData",
      JSON.stringify({
        upiId: scannedData.pa,
        amount: scannedData.am || "",
        name: scannedData.pn || "",
      }),
    );
    onNavigate("send");
  };

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-foreground mb-2">Scan & Pay</h1>
      <p className="text-muted-foreground text-sm mb-6">
        Point your camera at a UPI QR code to pay instantly.
      </p>

      {!scannedData ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl border border-border shadow-card overflow-hidden"
        >
          {/* Camera view */}
          <div className="relative aspect-square bg-black">
            <div
              ref={videoContainerRef}
              className="absolute inset-0 overflow-hidden"
            />
            <canvas ref={scanner.canvasRef} className="hidden" />

            {/* Scanning overlay */}
            {scanner.isScanning && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="relative w-56 h-56">
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-white rounded-tl" />
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-white rounded-tr" />
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-white rounded-bl" />
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-white rounded-br" />
                  <div className="absolute inset-x-0 top-1/2 h-0.5 bg-primary/70 animate-pulse" />
                </div>
              </div>
            )}

            {!scanner.isActive && !scanner.isLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-4">
                <Camera className="w-12 h-12 text-white/60" />
                <p className="text-white/70 text-sm">Camera inactive</p>
              </div>
            )}

            {scanner.isLoading && (
              <div
                className="absolute inset-0 flex items-center justify-center"
                data-ocid="scan.camera.loading_state"
              >
                <div className="w-8 h-8 rounded-full border-4 border-white border-t-transparent animate-spin" />
              </div>
            )}

            {scanner.error && (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center text-white gap-3 p-6"
                data-ocid="scan.camera.error_state"
              >
                <AlertTriangle className="w-10 h-10 text-yellow-400" />
                <p className="text-sm text-center">{scanner.error?.message}</p>
                <Button size="sm" variant="secondary" onClick={scanner.retry}>
                  Retry
                </Button>
              </div>
            )}
          </div>

          <div className="p-5 flex flex-col gap-3">
            {!scanner.isScanning ? (
              <Button
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-11 font-semibold"
                onClick={scanner.startScanning}
                disabled={!scanner.canStartScanning || scanner.isLoading}
                data-ocid="scan.start.primary_button"
              >
                <Camera className="mr-2 w-4 h-4" />
                Start Scanning
              </Button>
            ) : (
              <Button
                variant="outline"
                className="w-full h-11"
                onClick={scanner.stopScanning}
                data-ocid="scan.stop.button"
              >
                Stop
              </Button>
            )}
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-card rounded-2xl border border-border shadow-card p-6 space-y-5"
          data-ocid="scan.result.success_state"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-success-bg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-success" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">QR Code Scanned</h3>
              <p className="text-sm text-muted-foreground">
                Ready to proceed with payment
              </p>
            </div>
          </div>
          <div className="bg-muted/40 rounded-xl p-4 space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">UPI ID</span>
              <span className="text-sm font-semibold text-foreground">
                {scannedData.pa}
              </span>
            </div>
            {scannedData.pn && (
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Name</span>
                <span className="text-sm text-foreground">
                  {scannedData.pn}
                </span>
              </div>
            )}
            {scannedData.am && (
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Amount</span>
                <span className="text-sm font-semibold text-foreground">
                  ₹{scannedData.am}
                </span>
              </div>
            )}
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                setScannedData(null);
                setRawResult("");
              }}
              data-ocid="scan.rescan.button"
            >
              Rescan
            </Button>
            <Button
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
              onClick={handleProceedToSend}
              data-ocid="scan.proceed.primary_button"
            >
              Proceed to Pay
            </Button>
          </div>
        </motion.div>
      )}

      <p className="text-center text-xs text-muted-foreground mt-4">
        Supports all UPI QR codes (BHIM, PhonePe, GPay, Paytm)
      </p>
    </div>
  );
}
