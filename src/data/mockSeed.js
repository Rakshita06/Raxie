// Test-only accounts for the local mock backend (VITE_USE_MOCK=true). Never used against real Supabase.
export const MOCK_USERS = [
  { username: "dummy_user", password: "mock-user-pass-1", is_admin: false },
  { username: "dummy_admin", password: "mock-admin-pass-1", is_admin: true },
];
