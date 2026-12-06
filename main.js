

const USER_AGENT = "GitHub-Profile-Reporter-Week-2";

class GitHubUserNotFoundError extends Error {
  constructor(username) {
    super(`GitHub user not found: ${username}`);
    this.name = "GitHubUserNotFoundError";
  }
}

class GitHubRateLimitError extends Error {
  constructor() {
    super("GitHub rate limit reached. Try again later.");
    this.name = "GitHubRateLimitError";
  }
}

class GitHubReporter {
  constructor(username) {
    this.username = username;
  }

  async getReport() {
    const profileUrl = `https://api.github.com/users/${this.username}`;
    const repositoriesUrl =
      `https://api.github.com/users/${this.username}/repos?per_page=10&sort=updated`;

    
    const [profileResponse, repositoriesResponse] = await Promise.all([
      fetch(profileUrl, { headers: { "User-Agent": USER_AGENT } }),
      fetch(repositoriesUrl, { headers: { "User-Agent": USER_AGENT } })
    ]);

    
    for (const response of [profileResponse, repositoriesResponse]) {
      const remaining = response.headers.get("x-ratelimit-remaining");

      if (
        (response.status === 403 || response.status === 429) &&
        remaining === "0"
      ) {
        throw new GitHubRateLimitError();
      }

      if (response.status === 404) {
        throw new GitHubUserNotFoundError(this.username);
      }

      if (!response.ok) {
        throw new Error(`GitHub request failed with HTTP status ${response.status}.`);
      }
    }

    const [profile, repositories] = await Promise.all([
      profileResponse.json(),
      repositoriesResponse.json()
    ]);

    
    const repositoryDetails = repositories.map((repository) => ({
      name: repository.name,
      language: repository.language || "No language listed",
      stars: repository.stargazers_count,
      url: repository.html_url
    }));

    
    const totalStars = repositoryDetails.reduce(
      (total, repository) => total + repository.stars,
      0
    );

    
    const mostStarredRepository = repositoryDetails.reduce(
      (best, repository) =>
        !best || repository.stars > best.stars ? repository : best,
      null
    );

    return {
      username: profile.login,
      name: profile.name || profile.login,
      bio: profile.bio || "No bio provided",
      followers: profile.followers,
      publicRepos: profile.public_repos,
      repositories: repositoryDetails,
      repositoriesShown: repositoryDetails.length,
      totalStars,
      mostStarredRepository
    };
  }

  formatReport(report) {
    let output = "\n============================================\n";
    output += "           GITHUB PROFILE REPORTER\n";
    output += "============================================\n";
    output += `Username: ${report.username}\n`;
    output += `Name: ${report.name}\n`;
    output += `Bio: ${report.bio}\n`;
    output += `Followers: ${report.followers}\n`;
    output += `Public repositories on GitHub: ${report.publicRepos}\n`;
    output += `Repositories shown: ${report.repositoriesShown}\n`;
    output += "\nRECENTLY UPDATED REPOSITORIES\n";
    output += "--------------------------------------------\n";

    if (report.repositories.length === 0) {
      output += "No public repositories were returned.\n";
    } else {
      
      report.repositories.forEach((repository, index) => {
        output += `${index + 1}. ${repository.name} | ${repository.language} | ${repository.stars} stars\n`;
        output += `   ${repository.url}\n`;
      });
    }

    output += "--------------------------------------------\n";
    output += `Total stars in shown repositories: ${report.totalStars}\n`;
    output += `Most starred shown repository: ${
      report.mostStarredRepository ? report.mostStarredRepository.name : "None"
    }\n`;

    return output;
  }
}

async function runReporter(reporter) {
  console.log(`Starting report for ${reporter.username}...`);

  try {
    const report = await reporter.getReport();
    console.log(reporter.formatReport(report));
  } catch (error) {
    if (error instanceof GitHubUserNotFoundError) {
      console.log(error.message);
    } else if (error instanceof GitHubRateLimitError) {
      console.log(error.message);
    } else if (error instanceof TypeError) {
      console.log("Could not reach GitHub. Check your connection.");
    } else {
      console.log(error.message || "An unexpected error occurred.");
    }
  } finally {
    console.log("Report attempt finished.");
  }
}

async function main() {
  
  const reporter1 = new GitHubReporter("octocat");
  const reporter2 = new GitHubReporter("torvalds");

  
  await runReporter(reporter1);
  await runReporter(reporter2);
}

main();
