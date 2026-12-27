// Vercel serverless function: GET /api/github
// Proxies the public GitHub repos list so the browser never hits GitHub's
// rate limit directly (GITHUB_TOKEN stays server-side). Responses are cached
// at the edge with stale-while-revalidate.
const USER = process.env.GITHUB_USER || "knightking18-kss";

export async function GET() {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const res = await fetch(
    `https://api.github.com/users/${USER}/repos?per_page=100&sort=updated`,
    { headers },
  );
  if (!res.ok) return Response.json({ error: "GitHub unavailable" }, { status: 502 });

  const repos = (await res.json()) as Record<string, unknown>[];
  const slim = repos.map(
    ({ name, description, html_url, language, stargazers_count, fork }) => ({
      name,
      description,
      html_url,
      language,
      stargazers_count,
      fork,
    }),
  );

  return Response.json(slim, {
    headers: { "Cache-Control": "s-maxage=3600, stale-while-revalidate=86400" },
  });
}
