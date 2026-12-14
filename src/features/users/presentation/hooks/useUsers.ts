import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import type { Role } from "../../../../shared/types";
import { roleService } from "../../../../services/admin.service";
import type { UserUseCases } from "../../application/use-cases/userUseCases";
import type { User } from "../../domain/entities/User";
import type { UserCreateData } from "../../domain/types/UserCreateData";

export const userQueryKeys = {
  all: ["users"] as const,
  list: () => userQueryKeys.all,
  roles: ["roles"] as const,
};

export function createUsersQueryOptions(useCases: UserUseCases) {
  return {
    queryKey: userQueryKeys.list(),
    queryFn: useCases.getUsers,
  };
}

export function createUserRolesQueryOptions(
  listRoles: () => Promise<Role[]> = roleService.list,
) {
  return {
    queryKey: userQueryKeys.roles,
    queryFn: listRoles,
  };
}

export function createUserMutationOptions(
  queryClient: QueryClient,
  mutationFn: (data: UserCreateData) => Promise<User>,
  onSuccess?: () => void,
) {
  return {
    mutationFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: userQueryKeys.all });
      onSuccess?.();
    },
  };
}

export function createUserStatusMutationOptions(
  queryClient: QueryClient,
  mutationFn: (input: { id: number; active: boolean }) => Promise<unknown>,
) {
  return {
    mutationFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: userQueryKeys.all });
    },
  };
}

export function useUsers(useCases: UserUseCases) {
  return useQuery(createUsersQueryOptions(useCases));
}

export function useUserRoles() {
  return useQuery(createUserRolesQueryOptions());
}

export function useCreateUser(
  useCases: UserUseCases,
  onSuccess?: () => void,
) {
  const queryClient = useQueryClient();
  return useMutation(
    createUserMutationOptions(
      queryClient,
      useCases.createUser,
      onSuccess,
    ),
  );
}

export function useSetUserStatus(useCases: UserUseCases) {
  const queryClient = useQueryClient();
  return useMutation(
    createUserStatusMutationOptions(
      queryClient,
      ({ id, active }) => useCases.setUserStatus(id, active),
    ),
  );
}
