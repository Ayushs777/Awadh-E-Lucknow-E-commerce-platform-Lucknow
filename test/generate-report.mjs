import fs from 'fs';
import path from 'path';

const reportPath = path.join(process.cwd(), 'playwright-report', 'report.json');
const outputPath = path.join(process.cwd(), 'playwright-report', 'bug-report.md');

if (!fs.existsSync(reportPath)) {
  console.log('No Playwright report found at', reportPath);
  process.exit(0);
}

const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
const failed = [];

for (const suite of report.suites || []) {
  for (const spec of suite.specs || []) {
    for (const test of spec.tests || []) {
      const result = test.results?.[0];
      if (result?.status === 'failed' || result?.status === 'timedOut') {
        failed.push({
          title: `${spec.title} › ${test.title}`,
          error: result.error?.message || 'Unknown failure',
        });
      }
    }
  }
}

let md = `# QA Bug Report\n\nGenerated: ${new Date().toISOString()}\n\n`;
md += `**Total failures:** ${failed.length}\n\n`;

if (failed.length === 0) {
  md += 'All Playwright tests passed.\n';
} else {
  failed.forEach((bug, i) => {
    md += `## BUG-${i + 1}: ${bug.title}\n`;
    md += `**Severity:** High\n\n`;
    md += `**Actual result:**\n\`\`\`\n${bug.error}\n\`\`\`\n\n`;
  });
}

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, md);
console.log(`Report written to ${outputPath}`);
