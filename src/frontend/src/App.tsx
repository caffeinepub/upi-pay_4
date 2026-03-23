import { Toaster } from "@/components/ui/sonner";
import { useEffect, useState } from "react";
import DashboardLayout from "./components/DashboardLayout";
import SetupUpiModal from "./components/SetupUpiModal";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useMyProfile } from "./hooks/useQueries";
import LandingPage from "./pages/LandingPage";

export type AppPage =
  | "dashboard"
  | "send"
  | "scan"
  | "transactions"
  | "settings";

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: profile, isLoading: profileLoading } = useMyProfile();
  const [currentPage, setCurrentPage] = useState<AppPage>("dashboard");
  const [showSetupUpi, setShowSetupUpi] = useState(false);

  useEffect(() => {
    if (isAuthenticated && !profileLoading && profile !== undefined) {
      if (!profile || !profile.upiId) {
        setShowSetupUpi(true);
      } else {
        setShowSetupUpi(false);
      }
    }
  }, [isAuthenticated, profile, profileLoading]);

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" richColors />
      {!isAuthenticated ? (
        <LandingPage />
      ) : (
        <>
          <DashboardLayout
            currentPage={currentPage}
            onNavigate={setCurrentPage}
          />
          {showSetupUpi && (
            <SetupUpiModal
              open={showSetupUpi}
              onClose={() => setShowSetupUpi(false)}
            />
          )}
        </>
      )}
    </>
  );
}
