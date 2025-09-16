import { defineChain } from 'viem';

export const virtualChain = defineChain({
  id: 1313161863,
  name: 'StableWage Network',
  nativeCurrency: {
    decimals: 18,
    name: 'StableWage Network',
    symbol: 'SWN',
  },
  rpcUrls: {
    default: {
      http: ['https://0x4e454287.rpc.aurora-cloud.dev'],
      webSocket: ['wss://0x4e454287.rpc.aurora-cloud.dev'],
    },
  },
  blockExplorers: {
    default: {
      name: 'Explorer',
      url: 'https://0x4e454287.explorer.aurora-cloud.dev'
    },
  },
});