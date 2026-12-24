import { mkdirSync, writeFileSync, existsSync } from "fs";
import { join, basename } from "path";


export interface ExportOptions {
    output: string;
    filename?: string;
}

type ReportSection = {
    title: string;
    details?: [string, unknown][];
    lists?: [string, unknown[]][];
};

function ensureDirectory(path: string) {
    if (!existsSync(path)) {
        mkdirSync(path, { recursive: true });
    }
}

function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

function resolveFileName(
    options: ExportOptions,
    extension: string
) {
    return options.filename
        ? `${options.filename}.${extension}`
        : `quicklyzer-${timestamp()}.${extension}`;
}

function buildReportSections(project: any): ReportSection[] {
  return [
    {
      title: "Project",
      details: [
        ["Name", project.name],
        ["Version", project.version],
        ["Type", project.projectType],
        ["Language", project.language],
        ["Package Manager", project.packageManager],
        ["Framework", `${project.framework} ${project.frameworkVersion}`],
        ["Build Tool", `${project.buildTool} ${project.buildToolVersion}`],
        ["Entry Point", project.entryPoint],
        ["Files", project.totalFiles],
        ["Source Files", project.sourceFiles],
        ["Directories", project.directories],
        ["Lines of Code", project.linesOfCode],
        ["Project Size", `${project.projectSize} bytes`],
        ["Node Version", project.nodeVersion],
        ["CI System", project.ci],
        ["ESLint", project.eslint],
        ["Prettier", project.prettier],
        ["Monorepo", project.monorepo],
        ["Git Repository", project.git],
        ["README Present", project.readme],
        ["License Present", project.license],
        ["Scripts", project.scripts.join(", ") || "None"],
        ["Configuration Files", project.configFiles.join(", ") || "None"],
        ["Project Score", `${project.projectScore.score}/100 (${project.projectScore.rating})`]
      ]
    },
    {
      title: "Technology Stack",
      lists: [["Technologies", project.technologyStack]]
    },
    {
      title: "Project Structure and Code",
      details: [
        ["Largest File", `${project.largestFile.path} (${project.largestFile.lines} lines)`],
        ["Empty Files", project.code.emptyFiles],
        ["TODOs", project.code.todos.todo],
        ["FIXMEs", project.code.todos.fixme],
        ["HACKs", project.code.todos.hack],
        ["Notes", project.code.todos.note],
        ["Duplicate File Groups", Object.keys(project.code.duplicateFiles).length]
      ],
      lists: [
        ["Largest Directories", project.largestDirectories.map((directory: any) => `${directory.path} (${directory.fileCount} files)`)],
        ["Largest Files", project.code.largestFiles.map((file: any) => `${file.path} (${file.lines} lines)`)]
      ]
    },
    {
      title: "Package Health",
      details: [["Score", `${project.packageHealth.score}/10`]],
      lists: [
        ["Passed Checks", project.packageHealth.passed],
        ["Missing Checks", project.packageHealth.missing]
      ]
    },
    {
      title: "Dependencies",
      details: [
        ["Production Dependencies", project.dependencyAnalysis.production],
        ["Development Dependencies", project.dependencyAnalysis.development],
        ["Total Dependencies", project.dependencyAnalysis.total],
        ["Installed Packages", project.dependencyAnalysis.installed],
        ["Installed Size", project.dependencyAnalysis.installedSize],
        ["Dependency Risk", `${project.dependencyAnalysis.riskScore.score}/100 (${project.dependencyAnalysis.riskScore.rating})`],
        ["Private Package", project.dependencyAnalysis.packageInsights.private],
        ["Workspaces", project.dependencyAnalysis.packageInsights.workspaces],
        ["Package Manager", project.dependencyAnalysis.packageInsights.packageManager]
      ],
      lists: [
        ["Largest Packages", project.dependencyAnalysis.largestPackages.map((pkg: any) => `${pkg.name} (${pkg.size} bytes)`)],
        ["Unused Dependencies", project.dependencyAnalysis.unused],
        ["Missing Dependencies", project.dependencyAnalysis.missing],
        ["Duplicate Versions", project.dependencyAnalysis.duplicateVersions]
      ]
    },
    {
      title: "Git",
      details: [
        ["Available", project.gitAnalysis.available],
        ["Branch", project.gitAnalysis.branch],
        ["Remote", project.gitAnalysis.remote || "None"],
        ["Last Commit", project.gitAnalysis.lastCommit || "None"],
        ["Status", project.gitAnalysis.status],
        ["Health", `${project.gitAnalysis.health.score}/100 (${project.gitAnalysis.health.rating})`],
        ["Branches", project.gitAnalysis.localBranches],
        ["Tags", project.gitAnalysis.tags],
        ["Modified Files", project.gitAnalysis.modifiedFiles],
        ["Staged Files", project.gitAnalysis.stagedFiles],
        ["Untracked Files", project.gitAnalysis.untrackedFiles],
        ["Ahead / Behind", `${project.gitAnalysis.ahead} / ${project.gitAnalysis.behind}`],
        [".gitignore", `${project.gitAnalysis.gitignore.exists ? "Present" : "Missing"} (${project.gitAnalysis.gitignore.rules} rules)`]
      ],
      lists: [
        ["Recent Commits", project.gitAnalysis.recentCommits.map((commit: any) => `${commit.hash} ${commit.message}`)],
        ["Contributors", project.gitAnalysis.contributors.map((contributor: any) => `${contributor.name} (${contributor.commits} commits)`)],
        ["Recent Tags", project.gitAnalysis.recentTags],
        ["Recommendations", project.gitAnalysis.recommendations]
      ]
    },
    {
      title: "Documentation",
      details: [
        ["README", project.documentation.readme],
        ["Changelog", project.documentation.changelog],
        ["Contributing Guide", project.documentation.contributing],
        ["Code of Conduct", project.documentation.codeOfConduct],
        ["Security Policy", project.documentation.security],
        ["License", project.documentation.license],
        ["License Type", project.documentation.licenseType],
        ["Score", `${project.documentation.score.score}/100 (${project.documentation.score.rating})`],
        ["README Words", project.documentation.readmeStats.words],
        ["README Headings", project.documentation.readmeStats.headings],
        ["README Code Blocks", project.documentation.readmeStats.codeBlocks],
        ["README Links", project.documentation.readmeStats.links],
        ["README Badges", project.documentation.readmeStats.badges]
      ],
      lists: [
        ["README Sections", project.documentation.readmeSections],
        ["Recommendations", project.documentation.recommendations]
      ]
    },
    {
      title: "Security",
      details: [
        ["Score", `${project.security.score.score}/100 (${project.security.score.rating})`],
        ["Environment Files", project.security.envFiles.length],
        ["Dangerous Files", project.security.dangerousFiles.length],
        ["Potential Secrets", project.security.secrets.length],
        ["Sensitive Files", project.security.sensitiveFiles.length]
      ],
      lists: [
        ["Environment Files", project.security.envFiles],
        ["Dangerous Files", project.security.dangerousFiles],
        ["Potential Secret Patterns", project.security.secrets],
        ["Sensitive Files", project.security.sensitiveFiles],
        ["Recommendations", project.security.recommendations]
      ]
    },
    {
      title: "Architecture",
      details: [
        ["Modules", project.architecture.totalModules],
        ["Imports", project.architecture.totalImports],
        ["Dependency Depth", project.architecture.dependencyDepth],
        ["Public Modules", project.architecture.publicModules],
        ["Dead Modules", project.architecture.deadModules],
        ["Circular Dependencies", project.architecture.circularDependencies],
        ["Score", `${project.architecture.score.score}/100 (${project.architecture.score.rating})`]
      ],
      lists: [
        ["Layers", project.architecture.layers],
        ["Layer Summary", project.architecture.layerSummary.map((layer: any) => `${layer.name} (${layer.modules} modules)`)],
        ["Import Hotspots", project.architecture.importHotspots.map((hotspot: any) => `${hotspot.file} (${hotspot.imports} imports)`)],
        ["Recommendations", project.architecture.recommendations]
      ]
    },
    {
      title: "Performance",
      details: [
        ["Heavy Files", project.performance.totalHeavyFiles],
        ["Startup Cost", project.performance.startupCost],
        ["Heavy Dependencies", project.performance.heavyDependencies],
        ["Import Density", project.performance.importDensity],
        ["Score", `${project.performance.score.score}/100 (${project.performance.score.rating})`],
        ["Optimized Modules", project.performance.optimizationSummary.optimized],
        ["Modules Needing Attention", project.performance.optimizationSummary.needsAttention]
      ],
      lists: [
        ["Heavy Files", project.performance.heavyFiles.map((file: any) => `${file.file} (${file.size} bytes)`)],
        ["Largest Modules", project.performance.largestModules.map((module: any) => `${module.file} (${module.imports} imports)`)],
        ["Module Complexity", project.performance.moduleComplexity.map((module: any) => `${module.file} (score ${module.score})`)],
        ["Recommendations", project.performance.recommendations]
      ]
    },
    {
      title: "Testing",
      details: [
        ["Framework", project.testing.framework],
        ["Test Files", project.testing.testFiles.length],
        ["Unit Tests", project.testing.unitTests],
        ["Integration Tests", project.testing.integrationTests],
        ["End-to-End Tests", project.testing.e2eTests],
        ["Snapshots", project.testing.snapshots],
        ["Mocks", project.testing.mocks],
        ["Coverage", project.testing.coverage],
        ["Untested Files", project.testing.untestedFiles],
        ["Test Ratio", project.testing.testRatio],
        ["Score", `${project.testing.score.score}/100 (${project.testing.score.rating})`],
        ["Coverage Readiness", `${project.testing.coverageReadiness.ready ? "Ready" : "Not Ready"}: ${project.testing.coverageReadiness.reason}`],
        ["Organization", project.testing.organization],
        ["Maturity", project.testing.maturity.level]
      ],
      lists: [
        ["Test Distribution", [
          `Unit: ${project.testing.distribution.unit}`,
          `Integration: ${project.testing.distribution.integration}`,
          `End-to-end: ${project.testing.distribution.e2e}`
        ]],
        ["Largest Test Suites", project.testing.largestSuites.map((suite: any) => `${suite.file} (${suite.size} lines)`)],
        ["Recommendations", project.testing.recommendations]
      ]
    },
    {
      title: "API",
      details: [
        ["Endpoints", project.api.totalEndpoints],
        ["GraphQL", project.api.graphql],
        ["WebSocket", project.api.websocket],
        ["Swagger / OpenAPI", project.api.swagger],
        ["Middleware", project.api.middleware],
        ["API Version", project.api.version],
        ["Complexity", project.api.complexity],
        ["Maturity", project.api.maturity],
        ["Score", `${project.api.score.score}/100 (${project.api.score.rating})`]
      ],
      lists: [
        ["HTTP Methods", Object.entries(project.api.methods).map(([method, count]) => `${method}: ${count}`)],
        ["Route Groups", project.api.routeGroups.map((group: any) => `${group.group} (${group.count} routes)`)],
        ["Endpoints", project.api.endpoints.map((endpoint: any) => `${endpoint.method} ${endpoint.path} (${endpoint.file})`)],
        ["Recommendations", project.api.recommendations]
      ]
    },
    {
      title: "Build",
      details: [
        ["System", project.build.system],
        ["Assets", project.build.assets],
        ["Source Maps", project.build.sourceMaps],
        ["Minified Files", project.build.minifiedFiles],
        ["Tree Shaking", project.build.treeShaking],
        ["Code Splitting", project.build.codeSplitting],
        ["Bundles", project.build.bundles],
        ["Production Ready", project.build.productionReady],
        ["Maturity", project.build.maturity],
        ["Score", `${project.build.score.score}/100 (${project.build.score.rating})`]
      ],
      lists: [
        ["Output Folders", project.build.outputFolders],
        ["Asset Distribution", Object.entries(project.build.assetDistribution).map(([type, count]) => `${type}: ${count}`)],
        ["Recommendations", project.build.recommendations]
      ]
    },
    {
      title: "Overall Analysis",
      details: [
        ["Summary", project.intelligence.summary],
        ["Grade", project.intelligence.grade],
        ["Maturity", project.intelligence.maturity],
        ["Verdict", project.intelligence.verdict],
        ["Maintainability", `${project.intelligence.maintainability.score}/100 (${project.intelligence.maintainability.rating})`],
        ["Scalability", `${project.intelligence.scalability.score}/100 (${project.intelligence.scalability.rating})`],
        ["Technical Debt", project.intelligence.technicalDebt],
        ["Risk", project.intelligence.risk],
        ["Confidence", `${project.intelligence.confidence}%`]
      ],
      lists: [
        ["Strengths", project.intelligence.strengths],
        ["Weaknesses", project.intelligence.weaknesses],
        ["Recommendations", project.intelligence.recommendations],
        ["Roadmap", project.intelligence.roadmap]
      ]
    }
  ];
}

function renderMarkdownSection(section: ReportSection): string {
  const details = (section.details ?? [])
    .map(([label, value]) => `- ${label}: ${value}`)
    .join("\n");
  const lists = (section.lists ?? [])
    .map(([label, items]) => `### ${label}\n\n${items.length ? items.map(item => `- ${item}`).join("\n") : "- None"}`)
    .join("\n\n");
  return `## ${section.title}\n\n${[details, lists].filter(Boolean).join("\n\n")}`;
}

function escapeHtml(value: unknown): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderHtmlSection(section: ReportSection): string {
  const details = (section.details ?? []).map(([label, value]) =>
    `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`
  ).join("\n");
  const lists = (section.lists ?? []).map(([label, items]) =>
    `<h3>${escapeHtml(label)}</h3>\n<ul>\n${items.length ? items.map(item => `<li>${escapeHtml(item)}</li>`).join("\n") : "<li>None</li>"}\n</ul>`
  ).join("\n");
  return `<section>\n<h2>${escapeHtml(section.title)}</h2>\n${details ? `<table>\n${details}\n</table>` : ""}\n${lists}\n</section>`;
}

export function exportJson(
  data: unknown,
  options: ExportOptions
): string {

  ensureDirectory(options.output);

  const file = join(
    options.output,
    resolveFileName(options, "json")
  );

  writeFileSync(
    file,
    JSON.stringify(data, null, 2),
    "utf8"
  );

  return file;
}



export function exportMarkdown(
  project: any,
  options: ExportOptions
): string {

  ensureDirectory(options.output);

  const file = join(
    options.output,
    resolveFileName(options, "md")
  );

  const markdown = `# Quicklyzer Report\n\n${buildReportSections(project).map(renderMarkdownSection).join("\n\n")}\n`;

  writeFileSync(file, markdown);

  return file;
}


export function exportHtml(
  project: any,
  options: ExportOptions
): string {

  ensureDirectory(options.output);

  const file = join(
    options.output,
    resolveFileName(options, "html")
  );

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Quicklyzer Report</title>
<style>
body{font-family:Arial,sans-serif;padding:40px;line-height:1.5}
section{margin:2em 0}
table{border-collapse:collapse}
td,th{border:1px solid #ccc;padding:8px;text-align:left;vertical-align:top}
th{white-space:nowrap}
ul{margin-top:0}
</style>
</head>
<body>
<h1>Quicklyzer Report</h1>
${buildReportSections(project).map(renderHtmlSection).join("\n")}
</body>
</html>
`;

  writeFileSync(file, html);

  return file;
}



export function exportManifest(
    files: string[],
    options: ExportOptions
) {

    const manifest = {
        generatedAt: new Date().toISOString(),
        reports: files.map(file => basename(file))
    };

    const file = join(
        options.output,
        "manifest.json"
    );

    writeFileSync(
        file,
        JSON.stringify(manifest, null, 2)
    );

    return file;

}
