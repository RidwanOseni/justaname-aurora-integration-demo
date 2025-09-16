import { createConfig, http } from "wagmi";
import { mainnet } from "wagmi/chains";
import { injected, walletConnect } from "wagmi/connectors";
import { virtualChain } from "@/config/virtualChain";

export const config = createConfig({
  chains: [virtualChain, mainnet], // Ensure virtualChain is explicitly included in the chains array
  connectors: [
    injected(),
    walletConnect({
      projectId: import.meta.env.VITE_WALLET_CONNECT_PROJECT_ID || '',
      showQrModal: true,
    }),
  ],
  transports: {
    [virtualChain.id]: http(), // Crucially, define an HTTP transport for your virtualChain
    [mainnet.id]: http(),
  },
});