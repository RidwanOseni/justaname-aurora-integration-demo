import { useAddSubname, useIsSubnameAvailable } from "@justaname.id/react";
import { useMemo, useState } from "react";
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
import { useAccount } from "wagmi";
import { virtualChain } from "@/config/virtualChain";

export function SubnameForm() {
  const { addSubname, isAddSubnamePending } = useAddSubname();
  const { address, chain } = useAccount();

  // Add these console log statements for debugging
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid || isAddSubnamePending || !address) return;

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
        <Badge variant="outline" className="text-blue-500">
          <Spinner className="mr-2 h-4 w-4" /> Checking...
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
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Claim Your Subname</CardTitle>
        <CardDescription>
          Create your personalized ENS subname with optional metadata
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="username">Choose your subname</Label>
            <div className="flex items-center">
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="yourname"
                className="pr-24"
              />
              <span className="ml-2 font-medium">.{justaNameEnsDomain}</span>
            </div>
            {username && (
              <p className="text-sm text-muted-foreground">
                Full subname:{" "}
                <span className="font-semibold">
                  {username}.{justaNameEnsDomain}
                </span>
              </p>
            )}
            {getAvailabilityStatus()}
          </div>

          <div className="space-y-2">
            <Label>Optional Text Records</Label>
            <div className="grid grid-cols-2 gap-2">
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
            className="w-full"
            disabled={!isFormValid || isAddSubnamePending}
            onClick={handleSubmit}
          >
            {isAddSubnamePending ? (
              <>
                <Spinner className="mr-2 h-4 w-4" /> Claiming Subname...
              </>
            ) : (
              "Claim Subname"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}