import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import type { SchoolWriteData } from "../../domain/types/SchoolWriteData";
import type { SchoolUseCases } from "../../application/use-cases/schoolUseCases";

export const schoolQueryKeys = {
  all: ["schools"] as const,
  list: () => schoolQueryKeys.all,
};

export function createSchoolQueryOptions(useCases: SchoolUseCases) {
  return {
    queryKey: schoolQueryKeys.list(),
    queryFn: useCases.getSchools,
  };
}

export function createSchoolMutationOptions<TVariables>(
  queryClient: QueryClient,
  mutationFn: (variables: TVariables) => Promise<unknown>,
  onSuccess?: () => void,
) {
  return {
    mutationFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: schoolQueryKeys.all,
      });
      onSuccess?.();
    },
  };
}

export function useSchools(useCases: SchoolUseCases) {
  return useQuery(createSchoolQueryOptions(useCases));
}

export function useCreateSchool(
  useCases: SchoolUseCases,
  onSuccess?: () => void,
) {
  const queryClient = useQueryClient();
  return useMutation(
    createSchoolMutationOptions(
      queryClient,
      useCases.createSchool,
      onSuccess,
    ),
  );
}

export function useUpdateSchool(useCases: SchoolUseCases) {
  const queryClient = useQueryClient();
  return useMutation(
    createSchoolMutationOptions(
      queryClient,
      ({ id, data }: { id: number; data: SchoolWriteData }) =>
        useCases.updateSchool(id, data),
    ),
  );
}
