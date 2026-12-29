import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

test("weekly review falls back only for the known PR permission denial", () => {
  for (const [code, message, expected] of [
    [0, "https://example.test/pull/4", 0],
    [
      1,
      "GitHub Actions is not permitted to create or approve pull requests",
      0,
    ],
    [1, "network failure", 1],
  ]) {
    const check = spawnSync(
      "bash",
      [
        "-c",
        `
      gh() { echo "$MESSAGE"; return "$CODE"; }
      GITHUB_STEP_SUMMARY=$(mktemp ./.review-test.XXXXXX) || exit 2
      trap 'cat "$GITHUB_STEP_SUMMARY" >&2; rm -f "$GITHUB_STEP_SUMMARY"' EXIT
      source scripts/fia-docs-review.sh auto/test body.md
    `,
      ],
      {
        encoding: "utf8",
        env: {
          PATH: process.env.PATH,
          GITHUB_SERVER_URL: "https://example.test",
          GITHUB_REPOSITORY: "test/repo",
          MESSAGE: message,
          CODE: String(code),
        },
      },
    );
    assert.equal(check.status, expected);
    assert.match(check.stderr, /compare\/main\.\.\.auto\/test/);
    if (code && !expected) assert.match(check.stderr, /Manual PR required/);
    else assert.ok(check.stderr.includes(message));
  }
});
