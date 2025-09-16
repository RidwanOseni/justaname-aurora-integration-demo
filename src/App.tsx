import { useAccount } from "wagmi";
import { useMemo } from "react";
// Update this import to use the new constant
import { justaNameEnsDomain } from "./config/constants";
import { ConnectWallet } from "./components/wallet/ConnectWallet";
import { SubnameDisplay } from "./components/subname/SubnameDisplay";
import { SubnameForm } from "./components/subname/SubnameForm";
import { SubnamesList } from "./components/subname/SubnamesList";
import { ResolveEns } from "./components/subname/ResolveEns";
import { DebugPanel } from "./components/debug/DebugPanel";
import { useAccountSubnames } from "@justaname.id/react";
import { Toaster } from "./components/ui/sonner";

export default function App() {
  const { isConnected } = useAccount();
  const { accountSubnames } = useAccountSubnames();

  const claimedSubname = useMemo(() => {
    // Ensure this check uses our specific ENS domain
    return accountSubnames.find((subname) =>
      subname.ens.endsWith(justaNameEnsDomain as string)
    );
  }, [accountSubnames, justaNameEnsDomain]); // Add justaNameEnsDomain to dependency array

  return (
    // ... rest of the App component ...
    // The JSX content from source [14] would be here, but we are not modifying it directly for Task 1,
    // only the TypeScript logic above.
    <div className="flex min-h-screen flex-col items-center p-4">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold">JustaName Demo</h1>
        <p className="text-lg text-muted-foreground">
          Connect your wallet and claim your personalized ENS subname with
          custom metadata.
        </p>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-2xl space-y-8">
        {/* Wallet Connection */}
        <ConnectWallet />

        {/* Subnames List */}
        {isConnected && (
          <SubnamesList />
        )}

        {/* Subname Management */}
        {isConnected && (
          <div>
            {claimedSubname ? (
              <SubnameDisplay subname={claimedSubname} />
            ) : (
              <SubnameForm />
            )}
          </div>
        )}

        {/* ENS Resolution - Always displayed */}
        <ResolveEns />
      </main>

      {/* Footer */}
      <footer className="mt-auto py-4 text-center text-sm text-muted-foreground">
        Powered by JustaName.id • Built with React, Wagmi
      </footer>

      {/* Debug Panel (dev only) */}
      {import.meta.env.DEV && <DebugPanel />}

      {/* Toast notifications */}
      <Toaster />
    </div>
  );
}