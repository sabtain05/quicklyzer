import { afterEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { analyzeCICD, detectCIProviders } from '../services/cicd.js';
import { analyzeProject } from '../services/project.js';

const temporaryDirectories: string[] = [];

function createProject(files: string[]): string {
  const projectPath = fs.mkdtempSync(path.join(os.tmpdir(), 'quicklyzer-cicd-'));
  temporaryDirectories.push(projectPath);

  for (const file of files) {
    const filePath = path.join(projectPath, file);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, '{}');
  }

  fs.writeFileSync(path.join(projectPath, 'package.json'), JSON.stringify({ name: 'ci-test' }));
  return projectPath;
}

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

describe('CI provider reporting', () => {
  it('reports the same CircleCI provider for .circleci/config.yml', () => {
    const projectPath = createProject(['.circleci/config.yml']);

    expect(detectCIProviders(projectPath)).toEqual(['CircleCI']);
    expect(analyzeCICD(projectPath).providers).toEqual(['CircleCI']);
    expect(analyzeProject(projectPath).ci).toBe('CircleCI');
  });

  it('reports Jenkins consistently', () => {
    const projectPath = createProject(['Jenkinsfile']);

    expect(detectCIProviders(projectPath)).toEqual(['Jenkins']);
    expect(analyzeCICD(projectPath).providers).toEqual(['Jenkins']);
    expect(analyzeProject(projectPath).ci).toBe('Jenkins');
  });

  it('includes all existing providers in the same order', () => {
    const projectPath = createProject([
      '.github/workflows/build.yml',
      '.gitlab-ci.yml',
      'circle.yml',
      'azure-pipelines.yml'
    ]);
    const expectedProviders = ['GitHub Actions', 'GitLab CI', 'CircleCI', 'Azure Pipelines'];

    expect(detectCIProviders(projectPath)).toEqual(expectedProviders);
    expect(analyzeCICD(projectPath).providers).toEqual(expectedProviders);
    expect(analyzeProject(projectPath).ci).toBe(expectedProviders.join(', '));
  });

  it('reports multiple providers instead of only the first match', () => {
    const projectPath = createProject(['.circleci/config.yml', 'Jenkinsfile']);
    const expectedProviders = ['CircleCI', 'Jenkins'];

    expect(detectCIProviders(projectPath)).toEqual(expectedProviders);
    expect(analyzeCICD(projectPath).providers).toEqual(expectedProviders);
    expect(analyzeProject(projectPath).ci).toBe(expectedProviders.join(', '));
  });
});
