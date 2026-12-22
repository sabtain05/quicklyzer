iteFileSync(join(dir, "ignored", "skip.ts"),

    const stats = getProjectStatistics(dir, { ignore: ["ignored"] });
    const code = analyzeCode(dir, { ignore: ["ignored"] });

    expect(stats.totalFiles).toBe(1);
    expect(stats.sourceFiles).toBe(1);
    expect(code.extensions[".ts"]).toBe(1);
  });
});
