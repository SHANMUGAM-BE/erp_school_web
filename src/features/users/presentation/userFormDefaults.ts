import type { UserForm } from "./schemas/userSchema";

export const USER_FORM_DEFAULTS: UserForm = {
  username: "",
  displayName: "",
  email: "",
  mobile: "",
  password: "",
  userType: "STAFF",
  roleId: 0,
};
