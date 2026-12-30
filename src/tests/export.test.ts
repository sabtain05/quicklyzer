import { afterEach, describe, expect, it, vi } from "vitest";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { exportCommand } from "../commands/export.js";
import { exportHtml, exportMarkdown } from "../services/export.js";

const outputDirectories: string[] = [];

function createProject() {
  return {
    name: 'Demo <img src=x onerror="alert(1)">',
    version: "1.2.3",
    projectType: "Application",
    language: "TypeScript",
    packageManager: "npm",
    framework: "React",
    frameworkVersion: "18",
    buildTool: "Vite",
    buildToolVersion: "5",
    entryPoint: "src/index.ts",
    totalFiles: 12,
    sourceFiles: 8,
    directories: 3,
    linesOfCode: 240,
    projectSize: 4096,
    nodeVersion: ">=20",
    ci: "GitHub Actions",
    eslint: true,
    prettier: true,
    monorepo: false,
    git: true,
    readme: true,
    license: true,
    scripts: ["build", "test"],
    configFiles: ["tsconfig.json"],
    projectScore: { score: 82, rating: "Good" },
    technologyStack: ["TypeScript & <script>alert('x')</script>"],
    largestFile: { path: "src/app.ts", lines: 120 },
    code: {
      emptyFiles: 0,
      todos: { todo: 2, fixme: 1, hack: 0, note: 3 },
      duplicateFiles: {},
      largestFiles: [{ path: "src/app.ts", lines: 120 }]
    },
    largestDirectories: [{ path: "src", fileCount: 8 }],
    packageHealth: { score: 8, passed: ["name is set"], missing: ["repository URL"] },
    dependencyAnalysis: {
      production: 2,
      development: 3,
      total: 5,
      installed: 5,
      installedSize: "2 MB",
      riskScore: { score: 90, rating: "Excellent" },
      packageInsights: { private: false, workspaces: false, packageManager: "npm" },
      largestPackages: [{ name: "react", size: 1024 }],
      unused: ["unused-package"],
      missing: [],
      duplicateVersions: []
    },
    gitAnalysis: {
      available: true,
      branch: "main",
      remote: "",
      lastCommit: "",
      status: "Clean",
      health: { score: 100, rating: "Excellent" },
      localBranches: 1,
      tags: 0,
      modifiedFiles: 0,
      stagedFiles: 0,
      untrackedFiles: 0,
      ahead: 0,
      behind: 0,
      gitignore: { exists: true, rules: 2 },
      recentCommits: [],
      contributors: [],
      recentTags: [],
      recommendations: []
    },
    documentation: {
      readme: true,
      changelog: false,
      contributing: false,
      codeOfConduct: false,
      security: false,
      license: true,
      licenseType: "MIT",
      score: { score: 60, rating: "Fair" },
      readmeStats: { words: 100, headings: 4, codeBlocks: 1, links: 2, badges: 0 },
      readmeSections: ["Installation"],
      recommendations: ["Add a changelog"]
    },
    security: {
      score: { score: 95, rating: "Excellent" },
      envFiles: [],
      dangerousFiles: [],
      secrets: [],
      sensitiveFiles: [],
      recommendations: []
    },
    architecture: {
      totalModules: 8,
      totalImports: 12,
      dependencyDepth: 2,
      publicModules: 4,
      deadModules: 0,
      circularDependencies: 0,
      score: { score: 90, rating: "Excellent" },
      layers: ["UI", "Services"],
      layerSummary: [],
      importHotspots: [],
      recommendations: []
    },
    performance: {
      totalHeavyFiles: 1,
      startupCost: 2,
      heavyDependencies: 0,
      importDensity: 1.5,
      score: { score: 88, rating: "Good" },
      optimizationSummary: { optimized: 6, needsAttention: 2 },
      heavyFiles: [],
      largestModules: [],
      moduleComplexity: [],
      recommendations: ["Split the largest module"]
    },
    testing: {
      framework: "Vitest",
      testFiles: ["src/app.test.ts"],
      unitTests: 4,
      integrationTests: 1,
      e2eTests: 0,
      snapshots: 0,
      mocks: 2,
      coverage: true,
      untestedFiles: 1,
      testRatio: 0.6,
      score: { score: 80, rating: "Good" },
      coverageReadiness: { ready: true, reason: "Coverage tooling is configured" },
      organization: "Organized",
      maturity: { level: "Growing" },
      distribution: { unit: 4, integration: 1, e2e: 0 },
      largestSuites: [],
      recommendations: ["Add end-to-end tests"]
    },
    api: {
      totalEndpoints: 1,
      graphql: false,
      websocket: false,
      swagger: true,
      middleware: 1,
      version: "v1",
      complexity: "Low",
      maturity: "Growing",
      score: { score: 75, rating: "Good" },
      methods: { GET: 1, POST: 0, PUT: 0, PATCH: 0, DELETE: 0 },
      routeGroups: [],
      endpoints: [{ method: "GET", path: "/health", file: "src/routes.ts" }],
      recommendations: []
    },
    build: {
      system: "Vite",
      assets: 3,
      sourceMaps: 1,
      minifiedFiles: 2,
      treeShaking: true,
      codeSplitting: true,
      bundles: 2,
      productionReady: true,
      maturity: "Production",
      score: { score: 90, rating: "Excellent" },
      outputFolders: ["dist"],
      assetDistribution: { images: 1, fonts: 0, styles: 1, scripts: 1 },
      recommendations: []
    },
    intelligence: {
      summary: "Project has a solid foundation.",
      grade: "B",
      maturity: "Growing",
      verdict: "Project is ready for development.",
      maintainability: { score: 80, rating: "Good" },
      scalability: { score: 90, rating: "Excellent" },
      technicalDebt: "Low",
      risk: "Low",
      confidence: 85,
      strengths: ["Good architecture"],
      weaknesses: ["Documentation needs work"],
      recommendations: ["Review <script>alert('x')</script>"],
      roadmap: ["Expand testing"]
    }
  };
}

function createOutputDirectory(): string {
  const directory = mkdtempSync(join(tmpdir(), "quicklyzer-export-"));
  outputDirectories.push(directory);
  return directory;
}

afterEach(() => {
  for (const directory of outputDirectories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe("human-readable report exports", () => {
  it("includes the project's major analysis results in Markdown", () => {
    const output = createOutputDirectory();
    const report = readFileSync(
      exportMarkdown(createProject(), { output, filename: "report" }),
      "utf8"
    );

    expect(report).toContain("## Dependencies");
    expect(report).toContain("Unused Dependencies");
    expect(report).toContain("unused-package");
    expect(report).toContain("## Security");
    expect(report).toContain("## Architecture");
    expect(report).toContain("## Performance");
    expect(report).toContain("Split the largest module");
    expect(report).toContain("## Testing");
    expect(report).toContain("## Build");
    expect(report).toContain("## Overall Analysis");
    expect(report).toContain("Project has a solid foundation.");
    expect(report).toContain("Expand testing");
  });

  it("includes analysis details in HTML and escapes project-derived values", () => {
    const output = createOutputDirectory();
    const report = readFileSync(
      exportHtml(createProject(), { output, filename: "report" }),
      "utf8"
    );

    expect(report).toContain("Dependency Risk");
    expect(report).toContain("Coverage Readiness");
    expect(report).toContain("Overall Analysis");
    expect(report).toContain("Demo &lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
    expect(report).toContain("TypeScript &amp; &lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt;");
    expect(report).toContain("Review &lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt;");
    expect(report).not.toContain("<img src=x");
    expect(report).not.toContain("<script>alert");
  });
});

describe("export command", () => {
  it("prints an actionable error and sets a nonzero exit code when package.json is missing", async () => {
    const emptyDirectory = createOutputDirectory();
    const originalCwd = process.cwd();
    const originalExitCode = process.exitCode;
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    try {
      process.chdir(emptyDirectory);
      process.exitCode = 0;

      await exportCommand().parseAsync([], { from: "user" });

      expect(errorSpy).toHaveBeenCalledWith(
        "No package.json found in the current directory."
      );
      expect(process.exitCode).toBe(1);
    } finally {
      process.chdir(originalCwd);
      process.exitCode = originalExitCode;
      errorSpy.mockRestore();
    }
  });
});
