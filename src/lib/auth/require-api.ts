import { getSession } from "./session";
import { apiError } from "../api/errors";

export async function requireApiSession() {
  const session = await getSession();
  if (!session) {
    return { session: null, error: apiError("AUTH_INVALID_CREDENTIALS", "로그인이 필요합니다.") };
  }
  return { session, error: null };
}
