import { connection } from "next/server";
import { fail, ok } from "@/server/api";
import { AUTH_FAILURE } from "@/server/auth/repository-access";
import { GithubAuthError, listInstallationRepositories, listUserInstallations } from "@/server/auth/github-app";
import { markRevoked, resolveAuthorizedUser } from "@/server/auth/service";
import { getAuthDeps } from "@/server/deps";

export async function GET(req: Request) {
  await connection();
  const deps = getAuthDeps();
  const query = new URL(req.url).searchParams;
  const selected = query.get("installation");
  const installation = Number(selected);
  const page = Number(query.get("page") ?? "1");
  if (selected !== null && (!Number.isSafeInteger(installation) || installation < 1 || !Number.isSafeInteger(page) || page < 1)) {
    return fail(400, "invalid_selection", "Choose a valid GitHub installation and page.");
  }

  const user = await resolveAuthorizedUser(req, deps);
  if (!user.ok) {
    const error = AUTH_FAILURE[user.code];
    return fail(error.status, user.code, error.message);
  }

  try {
    if (selected === null) {
      const installations = await listUserInstallations(user.token, deps.fetchImpl);
      return ok({ installations: installations.map((item) => ({ id: item.id, account: item.account?.login ?? "GitHub account" })) });
    }

    const result = await listInstallationRepositories(user.token, installation, page, deps.fetchImpl);
    return result ? ok(result) : fail(404, "installation_unavailable", "This GitHub installation is unavailable to your account.");
  } catch (error) {
    if (error instanceof GithubAuthError) {
      if (error.code === "rate_limited") return fail(429, "rate_limited", AUTH_FAILURE.rate_limited.message);
      if (error.code === "unauthorized") {
        await markRevoked(user.account, deps, "token_rejected");
        return fail(401, "authorization_revoked", AUTH_FAILURE.authorization_revoked.message);
      }
    }
    return fail(502, "github_unavailable", "Could not load repositories from GitHub. Try again shortly.");
  }
}
