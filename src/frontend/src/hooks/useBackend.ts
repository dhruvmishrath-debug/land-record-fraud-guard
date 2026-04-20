import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type {
  CreateDisputeInput,
  CreateLandParcelInput,
  CreateTransferInput,
  RegisterVerifierInput,
  ResolveTransferInput,
  UpdateDisputeInput,
  UpdateLandParcelInput,
} from "../types";

// ─── Land Records ──────────────────────────────────────────────────────────────

export function useListLandRecords() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["landRecords"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listLandRecords();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetLandRecord(id: bigint) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["landRecord", id.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getLandRecord(id);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetOwnershipHistory(id: bigint) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["ownershipHistory", id.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getOwnershipHistory(id);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSearchByOwnerName(ownerName: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["searchOwner", ownerName],
    queryFn: async () => {
      if (!actor || !ownerName.trim()) return [];
      return actor.searchByOwnerName(ownerName);
    },
    enabled: !!actor && !isFetching && ownerName.trim().length > 0,
  });
}

export function useSearchBySurveyNumber(surveyNumber: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["searchSurvey", surveyNumber],
    queryFn: async () => {
      if (!actor || !surveyNumber.trim()) return [];
      return actor.searchBySurveyNumber(surveyNumber);
    },
    enabled: !!actor && !isFetching && surveyNumber.trim().length > 0,
  });
}

export function useCreateLandRecord() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateLandParcelInput) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.createLandRecord(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["landRecords"] });
      qc.invalidateQueries({ queryKey: ["governanceStats"] });
    },
  });
}

export function useUpdateLandRecord() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateLandParcelInput) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateLandRecord(input);
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ["landRecords"] });
      qc.invalidateQueries({
        queryKey: ["landRecord", variables.id.toString()],
      });
    },
  });
}

// ─── Transfers ─────────────────────────────────────────────────────────────────

export function useListTransferRequests() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["transfers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listTransferRequests();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListPendingTransfers() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["pendingTransfers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listPendingTransfers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetTransferRequest(id: bigint) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["transfer", id.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getTransferRequest(id);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRequestTransfer() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateTransferInput) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.requestTransfer(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["transfers"] });
      qc.invalidateQueries({ queryKey: ["pendingTransfers"] });
      qc.invalidateQueries({ queryKey: ["governanceStats"] });
    },
  });
}

export function useResolveTransfer() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ResolveTransferInput) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.resolveTransfer(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["transfers"] });
      qc.invalidateQueries({ queryKey: ["pendingTransfers"] });
      qc.invalidateQueries({ queryKey: ["landRecords"] });
      qc.invalidateQueries({ queryKey: ["governanceStats"] });
    },
  });
}

// ─── Verifiers ─────────────────────────────────────────────────────────────────

export function useListVerifiers() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["verifiers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listVerifiers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetVerifier(officerId: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["verifier", officerId],
    queryFn: async () => {
      if (!actor || !officerId) return null;
      return actor.getVerifier(officerId);
    },
    enabled: !!actor && !isFetching && !!officerId,
  });
}

export function useRegisterVerifier() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: RegisterVerifierInput) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.registerVerifier(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["verifiers"] });
    },
  });
}

export function useSetVerifierActive() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      officerId,
      active,
    }: { officerId: string; active: boolean }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.setVerifierActive(officerId, active);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["verifiers"] });
    },
  });
}

// ─── Disputes ──────────────────────────────────────────────────────────────────

export function useListDisputes() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["disputes"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listDisputes();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetDispute(id: bigint) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["dispute", id.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getDispute(id);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useFileDispute() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateDisputeInput) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.fileDispute(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["disputes"] });
      qc.invalidateQueries({ queryKey: ["governanceStats"] });
    },
  });
}

export function useUpdateDisputeStatus() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateDisputeInput) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateDisputeStatus(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["disputes"] });
    },
  });
}

// ─── Notifications ─────────────────────────────────────────────────────────────

export function useListNotifications() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listNotifications();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Governance ────────────────────────────────────────────────────────────────

export function useGovernanceStats() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["governanceStats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getGovernanceStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRecentActivity(limit = 10n) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["recentActivity", limit.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRecentActivity(limit);
    },
    enabled: !!actor && !isFetching,
  });
}
