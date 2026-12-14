import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import type { SettingsUseCases } from "../../application/use-cases/settingsUseCases";
import type { SettingsWriteData } from "../../domain/types/SettingsWriteData";

export const settingsQueryKeys = {
  all: ["settings"] as const,
  list: () => settingsQueryKeys.all,
};

export function createSettingsQueryOptions(useCases: SettingsUseCases) {
  return {
    queryKey: settingsQueryKeys.list(),
    queryFn: useCases.getSettings,
  };
}

export function createUpdateSettingsMutationOptions(
  queryClient: QueryClient,
  mutationFn: (settings: SettingsWriteData[]) => Promise<unknown>,
) {
  return {
    mutationFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: settingsQueryKeys.all,
      });
    },
  };
}

export function useSettings(useCases: SettingsUseCases) {
  return useQuery(createSettingsQueryOptions(useCases));
}

export function useUpdateSettings(useCases: SettingsUseCases) {
  const queryClient = useQueryClient();
  return useMutation(
    createUpdateSettingsMutationOptions(
      queryClient,
      useCases.updateSettings,
    ),
  );
}
