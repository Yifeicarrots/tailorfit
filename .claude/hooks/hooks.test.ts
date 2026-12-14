import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const hooksDir = path.resolve(__dirname);
const repoRoot = path.resolve(hooksDir, "..", "..");

type HookResult = { status: number | null; stdout: string; stderr: string };

function runHook(
  script: string,
  input: object,
  opts: { projectDir?: string; env?: NodeJS.ProcessEnv } = {},
): HookResult {
  const projectDir = opts.projectDir ?? repoRoot;
  const result = spawnSync("/bin/bash", [path.join(hooksDir, script)], {
    input: JSON.stringify(input),
    cwd: projectDir,
    env: { ...process.env, CLAUDE_PROJECT_DIR: projectDir, ...opts.env },
    encoding: "utf8",
  });
  return {
    status: result.status,
    stdout: result.stdout,
    stderr: result.stderr,
  };
}

const tempDirs: string[] = [];
function makeTempDir(): string {
  const dir = mkdtempSync(path.join(tmpdir(), "hooks-test-"));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0))
    rmSync(dir, { recursive: true, force: true });
});

describe("protect-files.sh", () => {
  const edit = (filePath: string) =>
    runHook("protect-files.sh", {
      tool_name: "Edit",
      tool_input: { file_path: filePath },
    });

  it.each([
    [".env.local", path.join(repoRoot, ".env.local")],
    [".env in a subfolder", path.join(repoRoot, "lib", ".env")],
    ["root log", path.join(repoRoot, "mcp-demo.txt")],
    [
      "root log through an existing folder",
      `${repoRoot}/lib/../run2-issue2.txt`,
    ],
  ])("blocks %s", (_label, filePath) => {
    expect(edit(filePath).status).toBe(2);
  });

  // Bypass reproduced in the C.L.E.A.R. review: case-insensitive disk (APFS).
  it.each([
    ["uppercase log name", path.join(repoRoot, "MCP-DEMO.txt")],
    ["uppercase extension", path.join(repoRoot, "run1-issue3.TXT")],
    ["uppercase .env", path.join(repoRoot, ".ENV.local")],
  ])("blocks %s", (_label, filePath) => {
    expect(edit(filePath).status).toBe(2);
  });

  // Bypass reproduced in the C.L.E.A.R. review: ".." through a missing folder.
  it("blocks a root log reached through a folder that doesn't exist", () => {
    expect(edit(`${repoRoot}/nope/../mcp-demo.txt`).status).toBe(2);
  });

  // Bypass reproduced in the C.L.E.A.R. re-check: glob characters in the path.
  it.each([
    ["* then ..", `${repoRoot}/*/../mcp-demo.txt`],
    ["* deeper in the path", `${repoRoot}/x/*/../../run1-issue3.txt`],
    ["? and [...]", `${repoRoot}/?/[a-z]/../../run2-issue2.txt`],
  ])(
    "blocks a root log reached through glob characters (%s)",
    (_label, filePath) => {
      expect(edit(filePath).status).toBe(2);
    },
  );

  // Bypass reproduced in the second C.L.E.A.R. re-check: newline in the path.
  it.each([
    ["root log", `${repoRoot}/x\n/../mcp-demo.txt`],
    [".env file", `${repoRoot}/x\n/../.env.local`],
  ])("blocks a path with a newline (%s)", (_label, filePath) => {
    expect(edit(filePath).status).toBe(2);
  });

  it("blocks a relative path to a root log", () => {
    expect(edit("./nope/../run1-issue3.txt").status).toBe(2);
  });

  it.each([
    ["a normal source file", path.join(repoRoot, "lib", "config.ts")],
    [
      "a log with the same name outside the root",
      path.join(repoRoot, "docs", "session-logs", "run1-issue3.txt"),
    ],
    ["a new file in a folder that doesn't exist", `${repoRoot}/nope/notes.txt`],
  ])("allows %s", (_label, filePath) => {
    expect(edit(filePath).status).toBe(0);
  });

  it("blocks and explains when jq is missing", () => {
    const emptyBin = makeTempDir();
    const result = runHook(
      "protect-files.sh",
      {
        tool_name: "Edit",
        tool_input: { file_path: path.join(repoRoot, "lib", "config.ts") },
      },
      { env: { PATH: emptyBin } },
    );
    expect(result.status).toBe(2);
    expect(result.stderr).toMatch(/jq/);
  });
});

describe("lint-edited-file.sh", () => {
  it("skips with a one-line note when node_modules isn't installed", () => {
    const project = makeTempDir();
    const file = path.join(project, "bad.ts");
    writeFileSync(file, "export const x: any = 1;\n");
    const result = runHook(
      "lint-edited-file.sh",
      { tool_input: { file_path: file } },
      { projectDir: project },
    );
    expect(result.status).toBe(0);
    expect(result.stdout.trim().split("\n")).toHaveLength(1);
    expect(result.stdout).toMatch(/node_modules/);
  });

  it("reports real lint errors to Claude with ESLint's output", () => {
    // ESLint ignores files outside the project, so the file must live in the repo.
    const dir = mkdtempSync(path.join(repoRoot, "tmp-hooks-test-"));
    tempDirs.push(dir);
    const file = path.join(dir, "bad.ts");
    writeFileSync(file, "export const x: any = 1;\n");
    const result = runHook("lint-edited-file.sh", {
      tool_input: { file_path: file },
    });
    expect(result.status).toBe(2);
    expect(result.stderr).toMatch(/no-explicit-any/);
  });

  it.each([
    [1, 2],
    [2, 0],
  ])(
    "when ESLint exits %i, the hook exits %i (only lint problems go back to Claude)",
    (eslintExit, hookExit) => {
      const project = makeTempDir();
      mkdirSync(path.join(project, "node_modules", ".bin"), {
        recursive: true,
      });
      const fakeEslint = path.join(project, "node_modules", ".bin", "eslint");
      writeFileSync(
        fakeEslint,
        `#!/bin/sh\necho "fake eslint output"\nexit ${eslintExit}\n`,
        { mode: 0o755 },
      );
      const file = path.join(project, "file.ts");
      writeFileSync(file, "export const x = 1;\n");
      const result = runHook(
        "lint-edited-file.sh",
        { tool_input: { file_path: file } },
        { projectDir: project },
      );
      expect(result.status).toBe(hookExit);
    },
  );
});

describe("test-on-stop.sh", () => {
  function projectWithFailingTests(lastCommitMessage: string): string {
    const project = makeTempDir();
    mkdirSync(project, { recursive: true });
    writeFileSync(
      path.join(project, "package.json"),
      JSON.stringify({
        name: "demo",
        private: true,
        scripts: { test: "echo 'FAIL demo.test.ts' && exit 1" },
      }),
    );
    const git = (...args: string[]) =>
      spawnSync(
        "git",
        [
          "-c",
          "user.name=t",
          "-c",
          "user.email=t@example.com",
          "-c",
          "core.hooksPath=/dev/null",
          ...args,
        ],
        {
          cwd: project,
        },
      );
    git("init", "-q");
    git("add", "-A");
    git("commit", "-q", "-m", lastCommitMessage);
    return project;
  }

  it.each([
    "test(demo): [red] add a failing test",
    "test: [red] add a failing test",
  ])("skips when the latest commit is a [red] TDD step (%s)", (subject) => {
    const project = projectWithFailingTests(subject);
    const result = runHook(
      "test-on-stop.sh",
      { stop_hook_active: false },
      { projectDir: project },
    );
    expect(result.status).toBe(0);
  });

  // False positive found in the C.L.E.A.R. re-check: "[red]" later in the subject.
  it.each([
    "fix(hooks): [green] skip test-on-stop after a [red] TDD commit",
    "docs: explain the [red]/[green] convention",
  ])(
    "still reports failures when [red] is not the TDD marker (%s)",
    (subject) => {
      const project = projectWithFailingTests(subject);
      const result = runHook(
        "test-on-stop.sh",
        { stop_hook_active: false },
        { projectDir: project },
      );
      expect(result.status).toBe(2);
    },
  );

  it("still reports failures after a non-[red] commit", () => {
    const project = projectWithFailingTests("feat(demo): [green] implement it");
    const result = runHook(
      "test-on-stop.sh",
      { stop_hook_active: false },
      { projectDir: project },
    );
    expect(result.status).toBe(2);
    expect(result.stderr).toMatch(/npm test failed/);
  });
});
