import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import type { RolesPermissionsUseCases } from "../../application/use-cases/rolesPermissionsUseCases";
import type { Role } from "../../domain/entities/Role";
import type { RoleCreateData } from "../../domain/types/RoleCreateData";

export const rolesPermissionsQueryKeys = {
  all: ["roles"] as const,
  list: () => rolesPermissionsQueryKeys.all,
};

export function createRolesQueryOptions(
  useCases: RolesPermissionsUseCases,
) {
  return {
    queryKey: rolesPermissionsQueryKeys.list(),
    queryFn: useCases.getRoles,
  };
}

export function createSetRolePermissionsMutationOptions(
  queryClient: QueryClient,
  mutationFn: (input: {
    roleId: number;
    permissionIds: number[];
  }) => Promise<unknown>,
) {
  return {
    mutationFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: rolesPermissionsQueryKeys.all,
      });
    },
  };
}

export function createRoleMutationOptions(
  queryClient: QueryClient,
  mutationFn: (data: RoleCreateData) => Promise<Role>,
  onSuccess?: (role: Role) => void,
) {
  return {
    mutationFn,
    onSuccess: async (role: Role) => {
      onSuccess?.(role);
      await queryClient.invalidateQueries({
        queryKey: rolesPermissionsQueryKeys.all,
      });
    },
  };
}

export function useRoles(useCases: RolesPermissionsUseCases) {
  return useQuery(createRolesQueryOptions(useCases));
}

export function useSetRolePermissions(
  useCases: RolesPermissionsUseCases,
) {
  const queryClient = useQueryClient();
  return useMutation(
    createSetRolePermissionsMutationOptions(
      queryClient,
      ({ roleId, permissionIds }) =>
        useCases.setRolePermissions(roleId, permissionIds),
    ),
  );
}

export function useCreateRole(
  useCases: RolesPermissionsUseCases,
  onSuccess?: (role: Role) => void,
) {
  const queryClient = useQueryClient();
  return useMutation(
    createRoleMutationOptions(
      queryClient,
      useCases.createRole,
      onSuccess,
    ),
  );
}
