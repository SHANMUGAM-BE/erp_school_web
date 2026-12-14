export type UserType = "STAFF" | "PARENT" | "STUDENT";

export interface UserCreateData {
  username: string;
  displayName: string;
  email: string;
  mobile: string;
  password: string;
  userType: UserType;
  roleId: number;
}
