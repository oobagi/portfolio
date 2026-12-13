const GITHUB_API = "https://api.github.com/users/oobagi/repos";

interface GitHubRepo {
  name: string;
  stargazers_count: number;
  fork: boolean;
}

async function getRepos(): Promise<GitHubRepo[]> {
  try {
    const res = await fetch(`${GITHUB_API}?per_page=100&sort=updated`, {
      headers: { Accept: "application/vnd.github.v3+json" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    return await res.json();
  } catch (error) {
    console.error("Could not load GitHub repositories", error);
    return [];
  }
}

export async function getProjectStars() {
  const repos = await getRepos();
  return new Map(
    repos
      .filter((repo) => !repo.fork)
      .map((repo) => [repo.name, repo.stargazers_count]),
  );
}
