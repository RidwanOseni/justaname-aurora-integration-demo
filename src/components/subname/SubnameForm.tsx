import { useAddSubname, useIsSubnameAvailable } from "@justaname.id/react";
import { useMemo, useState, useEffect } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { justaNameEnsDomain } from "@/config/constants";
import { useAccount, useSwitchChain } from "wagmi";
import { virtualChain } from "@/config/virtualChain";

export function SubnameForm() {
  const { addSubname, isAddSubnamePending } = useAddSubname();
  const { address, chain } = useAccount();
  const { switchChain } = useSwitchChain();

  console.log("Wagmi connected chain ID:", chain?.id);
  console.log("Expected virtual chain ID:", virtualChain.id);

  const [key, setKey] = useState("");
  const [value, setValue] = useState("");
  const [username, setUsername] = useState("");
  const debouncedUsername = useDebounce(username, 500);

  const {
    isSubnameAvailable,
    isSubnameAvailablePending: isCheckingAvailability,
  } = useIsSubnameAvailable({
    username: debouncedUsername.debouncedValue,
    ensDomain: justaNameEnsDomain,
  });

  const isFormValid = useMemo(() => {
    return (
      isSubnameAvailable?.isAvailable &&
      debouncedUsername.debouncedValue.length > 0 &&
      !(key.length > 0 && value === "") &&
      !(key === "" && value.length > 0) &&
      !!address
    );
  }, [isSubnameAvailable, debouncedUsername.debouncedValue, key, value, address]);

  const handleClaimAttempt = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isFormValid || isAddSubnamePending || !address) return;

    // Check if the connected wallet is on the virtual chain
    if (chain?.id !== virtualChain.id) {
      console.log("Attempting to switch chain to virtualChain.id:", virtualChain.id);
      try {
        // Request the wallet to switch to the virtual chain
        await switchChain({ chainId: virtualChain.id });
        return;
      } catch (error) {
        console.error("Failed to switch chain:", error);
        return;
      }
    }

    // If already on the virtual chain or after a successful switch, proceed with addSubname
    const virtualChainCoinType = (virtualChain.id + 2147483648).toString();
    addSubname({
      username: debouncedUsername.debouncedValue,
      text:
        key && value
          ? {
              [key]: value,
            }
          : undefined,
      addresses: {
        [virtualChainCoinType]: address,
      },
    });
  };

  const getAvailabilityStatus = () => {
    if (!debouncedUsername.debouncedValue) return null;
    if (isCheckingAvailability)
      return (
        <Badge
          variant="secondary"
          className="bg-gray-100 text-gray-700 border-gray-200"
        >
          <Spinner className="mr-2" /> Checking...
        </Badge>
      );
    if (isSubnameAvailable?.isAvailable)
      return (
        <Badge
          variant="secondary"
          className="bg-green-100 text-green-700 border-green-200"
        >
          Available
        </Badge>
      );
    return (
      <Badge
        variant="secondary"
        className="bg-red-100 text-red-700 border-red-200"
      >
        Not Available
      </Badge>
    );
  };

  return (
    <Card className="max-w-md w-full">
      <CardHeader>
        <CardTitle>Claim Your Subname</CardTitle>
        <CardDescription>
          Create your personalized ENS subname with optional metadata
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleClaimAttempt}>
          <div className="grid w-full items-center gap-4">
            <div className="flex flex-col space-y-1.5">
              <Label htmlFor="username">Choose your subname</Label>
              <div className="relative">
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="yourname"
                  className="pr-24"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                  .{justaNameEnsDomain}
                </span>
              </div>
              {username && (
                <p className="text-sm text-gray-500">
                  Full subname:{" "}
                  <span className="font-medium">
                    {username}.{justaNameEnsDomain}
                  </span>
                </p>
              )}
              {getAvailabilityStatus()}
            </div>
            <div className="flex flex-col space-y-1.5">
              <Label>Optional Text Records</Label>
              <Input
                id="key"
                type="text"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="twitter"
              />
              <Input
                id="value"
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="@username"
              />
            </div>
          </div>
          <Button
            type="submit"
            size="lg"
            className="w-full mt-6"
            disabled={!isFormValid || isAddSubnamePending}
            onClick={handleClaimAttempt}
          >
            {isAddSubnamePending ? (
              <>
                <Spinner className="mr-2" /> Claiming Subname...
              </>
            ) : chain?.id !== virtualChain.id ? (
              "Switch to Virtual Chain & Claim"
            ) : (
              "Claim Subname"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}