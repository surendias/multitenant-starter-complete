export type AuthState = { token?: string | null; orgId?: string | null };

export const auth = {
  get(): AuthState { return { token: localStorage.getItem("token"), orgId: localStorage.getItem("orgId") }; },
  set(token: string, orgId?: string) { localStorage.setItem("token", token); if (orgId) localStorage.setItem("orgId", orgId); },
  clear() { localStorage.removeItem("token"); localStorage.removeItem("orgId"); }
};
