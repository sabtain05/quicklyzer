import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { analyzeFile, analyzeProjectMetrics } from '../services/metrics.js';

const tempFilePath = path.join(process.cwd(), 'temp-metrics-test.ts');
const tempJavaScriptFilePath = path.join(process.cwd(), 'temp-metrics-test.js');
const tempPythonFilePath = path.join(process.cwd(), 'temp-metrics-test.py');

describe('Code Metrics Analyzer', () => {
  beforeAll(() => {
    const testCode = `
      class TestClass {
        constructor() {}
        methodOne() {
          if (true) {
            console.log("nested");
          }
        }
      }
      
      function complexFunction(a, b, c, d, e) {
        for(let i=0; i<10; i++) {
          if (i % 2 === 0) {
            console.log("even");
          } else {
            console.log("odd");
          }
        }
      }
    `;
    fs.writeFileSync(tempFilePath, testCode);
    fs.writeFileSync(tempJavaScriptFilePath, 'function jsFunction(value) { if (value) return true; return false; }\n');
    fs.writeFileSync(tempPythonFilePath, `
class Calculator:
    def compute(self, value, threshold, mode, enabled):
        if value > threshold and enabled:
            for item in range(value):
                if item == 2:
                    return item
        elif value == 0:
            return 0
        return -1

    def plain(self):
        return 1

def dispatch(flag):
    if flag:
        return 1
    return 0
`);
  });

  afterAll(() => {
    for (const file of [tempFilePath, tempJavaScriptFilePath, tempPythonFilePath]) {
      if (fs.existsSync(file)) {
        fs.unlinkSync(file);
      }
    }
  });

  it('should correctly detect classes and functions', () => {
    const result = analyzeFile(tempFilePath);
    expect(result).not.toBeNull();
    expect(result?.classes).toBe(1);
    expect(result?.functions).toBe(2);
  });

  it('should identify long parameter lists', () => {
    const result = analyzeFile(tempFilePath);
    const complexFunc = result?.functionDetails.find(f => f.name === 'complexFunction');
    expect(complexFunc?.parameters).toBe(5);
  });

  it('should calculate cyclomatic complexity greater than baseline', () => {
    const result = analyzeFile(tempFilePath);

    expect(result?.cyclomaticComplexity).toBeGreaterThan(2); 
  });

  it('should analyze Python functions, classes, parameters, and branching complexity', () => {
    const fileResult = analyzeFile(tempPythonFilePath);
    const result = analyzeProjectMetrics([tempPythonFilePath, path.join(process.cwd(), 'ignored.go')]);

    expect(fileResult?.functions).toBe(3);
    expect(fileResult?.classes).toBe(1);
    expect(fileResult?.cyclomaticComplexity).toBe(9);
    expect(fileResult?.classDetails[0]).toMatchObject({ name: 'Calculator', methods: 2, complexity: 7 });
    expect(result.totalFilesAnalyzed).toBe(1);
    expect(result.totalFunctionsAnalyzed).toBe(3);
    expect(result.totalClassesAnalyzed).toBe(1);
    expect(result.totalComplexity).toBe(9);
    expect(result.averageCognitiveComplexity).toBeGreaterThan(0);
    expect(result.longParameterLists).toHaveLength(1);
    expect(result.longParameterLists[0].name).toBe('compute');
    expect(result.longParameterLists[0].parameters).toBe(5);
  });

  it('should retain JavaScript and TypeScript coverage while excluding unsupported extensions', () => {
    const result = analyzeProjectMetrics([
      tempFilePath,
      tempJavaScriptFilePath,
      path.join(process.cwd(), 'ignored.go')
    ]);

    expect(result.totalFilesAnalyzed).toBe(2);
    expect(result.totalFunctionsAnalyzed).toBe(3);
    expect(result.totalClassesAnalyzed).toBe(1);
  });
});