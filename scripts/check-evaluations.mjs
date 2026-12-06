import { execFileSync } from 'node:child_process'
import { appendFileSync, cpSync, existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, relative } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const projects = new Map([
  ['constants', {
    assets: 'skills/code-quality/assets/constants',
    description: 'Shared constants and deep freezing of nested data.',
  }],
  ['request-tracking', {
    assets: 'skills/axios/assets/request-tracking',
    description: 'Axios request tracking in Pinia, including concurrency, cancellation and errors.',
  }],
  ['vue-catalog', {
    assets: null,
    description: 'Vue catalog rendering, filtering and reactive updates.',
  }],
  ['vue-quality', {
    assets: null,
    description: 'Adoption of the Vue quality profile. Its single Vitest case checks the visible status after toggling a task. Lint, formatting, types and build are separate checks.',
  }],
])
const summaryFile = process.env.GITHUB_STEP_SUMMARY
const reportName = '.toolkit-vitest-report.json'
const generated = new Set(['.git', '.cache', 'node_modules', 'dist', 'coverage', reportName])

/**
 * @typedef {{ fullName: string, status: string }} TestCase
 * @typedef {{ name: string, status: string, assertionResults: TestCase[] }} TestFile
 * @typedef {{ numPassedTests: number, numFailedTests: number, numPendingTests: number, numTodoTests: number, testResults: TestFile[] }} TestReport
 * @typedef {{ name: string, step?: string, completedSteps: Set<string>, status: string, report?: TestReport }} Evaluation
 */

/**
 * @param {string} value Text from the test report.
 * @returns {string} Escaped summary text on one line.
 */
function markdown(value) {
  return value.replace(/[&<>|]/g, (character) => `&#${character.charCodeAt(0)};`)
    .replace(/[\r\n]+/g, ' ')
    .replace(/[\\`*_[\]]/g, '\\$&')
}

const statusIcons = new Map([
  ['passed', '✅'],
  ['failed', '❌'],
  ['skipped', '⏭️'],
  ['pending', '⏭️'],
  ['todo', '📝'],
  ['not run', '⚪'],
])

/**
 * @param {string} status Project, file, or test status.
 * @returns {string} Status icon, with a neutral fallback.
 */
function statusIcon(status) {
  return statusIcons.get(status.toLowerCase()) ?? '⚪'
}

/**
 * @param {Evaluation[]} evaluations Selected projects in execution order.
 * @returns {string} Markdown project table and per-test details.
 */
function summarize(evaluations) {
  const lines = [
    '## Toolkit evaluation projects',
    '',
    'The table shows the stages of each evaluation. — means the stage is outside the evaluation scope. Vitest counts are in the details below.',
    '',
    ...evaluations.map(({ name }) => `- **${markdown(name)}** — ${projects.get(name)?.description}`),
    '',
    '| Project | Install | Lint and formatting | Types | Tests | Build | Result |',
    '| --- | --- | --- | --- | --- | --- | --- |',
  ]
  for (const { name, step, completedSteps, status } of evaluations) {
    const quality = name === 'vue-quality'
    const stages = ['install', quality && 'lint and formatting', 'typecheck', 'tests', quality && 'build']
    const cells = stages.map((stage) => {
      if (!stage) {
        return '—'
      }
      if (stage === step && status === 'Failed') {
        return '❌&nbsp;Failed'
      }
      if (completedSteps.has(stage)) {
        return '✅&nbsp;Passed'
      }
      return '⏭️&nbsp;Skipped'
    })
    const result = status === 'Failed' ? `Failed: ${step}` : status
    lines.push(`| ${name} | ${cells.join(' | ')} | ${statusIcon(status)}&nbsp;${result} |`)
  }
  for (const { name, step, status, report } of evaluations) {
    if (status === 'Failed' && !report) {
      lines.push('', `❌ **${name}** stopped at **${step}**. Vitest did not produce a report. See the step log.`)
    }
    if (!report) {
      continue
    }
    lines.push(
      '',
      '<details>',
      `<summary>${name} — Vitest results</summary>`,
      '',
      `Files: ${report.testResults.length} · Passed: ${report.numPassedTests} · Failed: ${report.numFailedTests} · Skipped: ${report.numPendingTests} · Todo: ${report.numTodoTests}`,
      '',
    )
    for (const file of report.testResults) {
      lines.push(`- **${markdown(file.name)}** — ${statusIcon(file.status)} ${markdown(file.status)}`)
      for (const test of file.assertionResults) {
        lines.push(`  - ${statusIcon(test.status)} ${markdown(test.status)} — ${markdown(test.fullName)}`)
      }
    }
    lines.push('', '</details>')
  }
  return `${lines.join('\n')}\n`
}

/**
 * @param {Evaluation} evaluation
 * @param {string | null | undefined} assetsPath
 */
function checkProject(evaluation, assetsPath) {
  const { name } = evaluation
  evaluation.step = 'prepare project'
  const directory = mkdtempSync(join(tmpdir(), `toolkit-${name}-`))
  const projectPath = join('evaluations', name, 'project')
  const project = join(directory, projectPath)
  /** @type {import('node:child_process').ExecFileSyncOptions} */
  const options = {
    cwd: project,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  }

  /**
   * @param {string} step Name shown if the command fails.
   * @param {string[]} args pnpm arguments.
   */
  function run(step, args) {
    evaluation.step = step
    execFileSync('pnpm', args, options)
    evaluation.completedSteps.add(step)
  }

  try {
    cpSync(join(root, projectPath), project, {
      recursive: true,
      filter: (source) => !generated.has(basename(source)),
    })
    cpSync(join(root, 'pnpm-workspace.yaml'), join(project, 'pnpm-workspace.yaml'))
    if (name === 'vue-quality') {
      // Husky installs its hook in the temporary repository.
      execFileSync('git', ['init', '--quiet'], options)
    }
    run('install', ['install', '--frozen-lockfile'])
    evaluation.step = 'prepare resources'
    if (assetsPath) {
      cpSync(join(root, assetsPath), join(directory, assetsPath), { recursive: true })
      // Resources outside the test project resolve the same package instances.
      symlinkSync(join(project, 'node_modules'), join(directory, 'node_modules'), 'junction')
    }
    if (name === 'vue-quality') {
      run('lint and formatting', ['run', 'lint'])
    }
    run('typecheck', ['run', 'typecheck'])
    const reportPath = join(project, reportName)
    try {
      const reporters = summaryFile ? ['--reporter=default', '--reporter=json', `--outputFile=${reportName}`] : []
      run('tests', ['run', 'test', ...reporters])
    }
    finally {
      if (summaryFile && existsSync(reportPath)) {
        /** @type {TestReport} */
        const report = JSON.parse(readFileSync(reportPath, 'utf8'))
        const projectRoot = realpathSync(project)
        for (const file of report.testResults) {
          file.name = relative(projectRoot, file.name).replaceAll('\\', '/')
        }
        evaluation.report = report
      }
    }
    if (name === 'vue-quality') {
      run('build', ['run', 'build'])
    }
    evaluation.status = 'Passed'
  }
  catch (error) {
    evaluation.status = 'Failed'
    throw error
  }
  finally {
    rmSync(directory, {
      recursive: true,
      force: true,
    })
  }
}

const names = process.argv.slice(2)
for (const name of names) {
  if (!projects.has(name)) {
    throw new Error(`Unknown evaluation: ${name}`)
  }
}
/** @type {Evaluation[]} */
const evaluations = [...(names.length ? names : projects.keys())].map((name) => ({
  name,
  completedSteps: new Set(),
  status: 'Not run',
}))
try {
  for (const evaluation of evaluations) {
    console.log(`\n=== ${evaluation.name} ===`)
    checkProject(evaluation, projects.get(evaluation.name)?.assets)
  }
}
finally {
  if (summaryFile) {
    appendFileSync(summaryFile, summarize(evaluations))
  }
}
