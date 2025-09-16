import { WagmiProvider} from "wagmi";
import {QueryClientProvider} from "@tanstack/react-query";
import {JustaNameProvider} from "@justaname.id/react";
import {QueryClient} from "@tanstack/query-core";
import {config} from "@/wagmi/config";
import { useState} from "react";
import { origin, domain, justaNameApiKey, justaNameEnsDomain, virtualChainProviderUrl } from "@/config/constants";
import { virtualChain } from "@/config/virtualChain";
import type { JustaNameProviderConfig } from "@justaname.id/react";

export interface ProviderProps {
  children?: React.ReactNode;
}

export const Providers: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        retry: (failureCount, error) => {
          console.error('Query failed:', error);
          return failureCount < 3;
        },
        staleTime: 1000 * 60 * 5,
      },
    },
  }));

  const missingVars = [];
  if (!virtualChainProviderUrl) missingVars.push('VITE_APP_VIRTUAL_CHAIN_PROVIDER_URL');
  if (!justaNameApiKey) missingVars.push('VITE_APP_JUSTANAME_API_KEY');
  if (!justaNameEnsDomain) missingVars.push('VITE_APP_ENS_DOMAIN');

  if (missingVars.length > 0) {
    console.warn('Missing configuration variables:', missingVars);
  }

  const justanameConfig: JustaNameProviderConfig = {
    config: {
      origin,
      domain: domain || 'localhost',
    },
    networks: [
      {
        chainId: virtualChain.id as any, // Configure JustaName SDK to recognize our virtual chain's ID
        providerUrl: virtualChainProviderUrl,
      },
    ],
    ensDomains:[{
      ensDomain: justaNameEnsDomain,
      chainId: virtualChain.id as any, // Associate the 'justan.id' domain with our virtual chain's ID
      apiKey: justaNameApiKey,
    }],
  };

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <JustaNameProvider config={justanameConfig}>
          {children}
        </JustaNameProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
};