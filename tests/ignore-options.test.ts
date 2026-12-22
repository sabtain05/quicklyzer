const code = analyzeCode(dir,

    expect(stats.totalFiles).toBe(1);
    expect(stats.sourceFiles).toBe(1);
    expect(code.extensions[".ts"]).toBe(1);
  });
});
