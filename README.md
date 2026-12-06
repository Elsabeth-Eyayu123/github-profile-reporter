# GitHub Profile Reporter

## About the Project

GitHub Profile Reporter is a console-based JavaScript application developed for the BeXpert Week 2 assignment.

It retrieves live public GitHub profile information and recently updated public repositories for two developers. It uses these GitHub REST API endpoints:

- `https://api.github.com/users/USERNAME`
- `https://api.github.com/users/USERNAME/repos?per_page=10&sort=updated`

The program summarizes each developer's profile, repository languages, star counts, and most-starred repository.

## Features

- Creates two separate `GitHubReporter` instances.
- Fetches profile and repository data from the public GitHub API.
- Runs the two independent requests in parallel with `Promise.all()`.
- Lists up to ten recently updated public repositories.
- Calculates total stars in the repositories returned.
- Finds the most-starred repository in the returned list.
- Handles missing profile fields and missing repository languages.
- Handles missing users, rate limits, and network failures.
- Prints a completion message after every report attempt.

## Technologies Used

- JavaScript
- Node.js 22 or later
- GitHub REST API
- Node.js built-in `fetch()`

No external packages, API token, database, Express, or web server are required.

## Week 2 Concepts Demonstrated

- **Promises:** `fetch()` returns promises for HTTP responses, and `response.json()` returns promises for parsed response bodies.
- **async/await:** `getReport()` and `main()` are asynchronous functions. `await` makes the asynchronous flow easier to read.
- **Promise.all():** The profile and repository requests are independent, so they are started together. `Promise.all()` returns results in the same order as the promises were supplied, even if they finish at different times.
- **try/catch/finally:** `runReporter()` catches errors and always prints `Report attempt finished.` in its `finally` block.
- **throw:** The program throws a custom error for a 404 response and another custom error for the specified rate-limit response.
- **Custom error class:** `GitHubUserNotFoundError` represents a username GitHub cannot find. `GitHubRateLimitError` represents the rate-limit condition.
- **Class and instances:** `GitHubReporter` is the class. `reporter1` and `reporter2` are separate instances. Each stores its own username in `this.username`.
- **Ordinary objects:** The API profile and repository values, and the report returned by `getReport()`, are ordinary JavaScript objects. They are not `GitHubReporter` instances.
- **Array callbacks:** `map()` transforms repository data, `reduce()` calculates the total stars and most-starred repository, and `forEach()` adds repositories to the formatted report. These callbacks run synchronously; they do not wait for network activity.

### Promise states

- **Pending:** A request promise is pending while the program waits for GitHub's response.
- **Fulfilled:** The `fetch()` promise is fulfilled when GitHub returns an HTTP response. The response may still have an unsuccessful status, so the program checks `response.ok`.
- **Rejected:** A request promise may reject if the request cannot be completed, for example because of a network failure.

### Alternative Promise-chain example

The actual application uses `async/await`. This is an alternative way to consume `getReport()`:

```javascript
reporter1.getReport()
  .then((report) => {
    console.log(reporter1.formatReport(report));
  })
  .catch((error) => {
    console.log(error.message);
  })
  .finally(() => {
    console.log("Report attempt finished.");
  });
```

This is an explanatory example for the README, not an extra API request to add to the program.

## Questions

### 1. Why can the profile and repository requests run in parallel?

The requests are independent. The profile request does not need the repository response, and the repository request does not need the profile response. `Promise.all()` can therefore start both requests without waiting for one to finish before starting the other.

### 2. Why do you await response.json() after awaiting fetch()?

`fetch()` first returns a `Response` object containing the HTTP status, headers, and body. Reading and parsing the body as JSON is another asynchronous operation. The program awaits `response.json()` before using the parsed data.

### 3. How does an HTTP 404 differ from a rejected fetch() request?

An HTTP 404 means the request reached GitHub and GitHub returned a response saying the user was not found. The `fetch()` promise is normally fulfilled, so the program must check the response status. A rejected `fetch()` promise usually means the request could not be completed, such as because of a network problem.

### 4. What does this.username refer to for each reporter instance?

`this.username` refers to the username stored on the current `GitHubReporter` object. The first reporter uses its own username, and the second reporter uses its own username. Their values are separate.

### 5. Which callbacks appear in your program, and when do they run?

The program uses callbacks with `map()`, `reduce()`, and `forEach()`. They run synchronously when the corresponding array method processes the repository array. They are different from asynchronous callbacks because they do not wait for a network response.

## How to Run

1. Install Node.js 22 or later.
2. Connect your computer to the internet.
3. Download or clone this repository.
4. Open the project folder in a terminal.
5. Run:

```bash
node main.js
```

6. The two usernames are set near the bottom of `main.js`:

```javascript
const reporter1 = new GitHubReporter("octocat");
const reporter2 = new GitHubReporter("torvalds");
```

Replace `octocat` and `torvalds` with other public GitHub usernames if you want to report on different developers.

## Sample Output

The values below are examples only. Your actual output depends on live GitHub API data.

```text
Starting report for octocat...

============================================
           GITHUB PROFILE REPORTER
============================================
Username: octocat
Name: The Octocat
Bio: ...
Followers: ...
Public repositories on GitHub: ...
Repositories shown: ...

RECENTLY UPDATED REPOSITORIES
--------------------------------------------
1. example-repository | JavaScript | 5 stars
--------------------------------------------
Total stars in shown repositories: 5
Most starred shown repository: example-repository

Report attempt finished.
```

A missing-user test should display a message similar to:

```text
GitHub user not found: made-up-user-123456
Report attempt finished.
```

## Author

Elsabeth Eyayu

## Project Context

BeXpert — Week 2 Asynchronous JavaScript Fundamentals
