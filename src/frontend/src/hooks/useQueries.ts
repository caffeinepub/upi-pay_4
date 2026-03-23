import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Transaction, UserProfile } from "../backend.d";
import { useActor } from "./useActor";

export function useMyProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["myProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useDashboardData() {
  const { actor, isFetching } = useActor();
  return useQuery<{ balance: number; recentTransactions: Transaction[] }>({
    queryKey: ["dashboard"],
    queryFn: async () => {
      if (!actor) return { balance: 0, recentTransactions: [] };
      return actor.getDashboardData();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllTransactions() {
  const { actor, isFetching } = useActor();
  return useQuery<Transaction[]>({
    queryKey: ["transactions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTransactions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetUserByUpiId(upiId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["userByUpi", upiId],
    queryFn: async () => {
      if (!actor || !upiId) return null;
      return actor.getUserByUpiId(upiId);
    },
    enabled: !!actor && !isFetching && upiId.includes("@"),
  });
}

export function useSendMoney() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      recipientUpiId,
      amount,
    }: {
      recipientUpiId: string;
      amount: number;
      note?: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.sendMoney(recipientUpiId, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["myProfile"] });
    },
  });
}

export function useCreateOrUpdateUpiId() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      displayName,
      upiId,
    }: {
      displayName: string;
      upiId: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createOrUpdateUpiId(displayName, upiId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myProfile"] });
    },
  });
}
