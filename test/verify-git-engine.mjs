import { gitRunner } from '../src/main/git/GitRunner.js';
import { StatusParser } from '../src/main/git/StatusParser.js';
import { CommitParser } from '../src/main/git/CommitParser.js';
import { BranchParser } from '../src/main/git/BranchParser.js';
import { DiffParser } from '../src/main/git/DiffParser.js';
import * as fs from 'fs';
import * as path from 'path';

async function testGitEngine() {
  console.log('🧪 Testing Git Engine in workspace repository...');
  const repoPath = process.cwd();

  // 1. GitRunner check
  const res = await gitRunner.run(repoPath, ['status']);
  console.log('✓ GitRunner works. Exit code:', res.exitCode);

  // 2. StatusParser check
  const status = await StatusParser.getStatus(repoPath);
  console.log('✓ StatusParser works. Current branch:', status.currentBranch);
  console.log(`  Staged: ${status.stagedFiles.length}, Unstaged: ${status.unstagedFiles.length}, Untracked: ${status.untrackedFiles.length}`);

  // 3. DiffParser check on unified diff text
  const sampleDiff = `diff --git a/file.txt b/file.txt
index 0000000..1111111 100644
--- a/file.txt
+++ b/file.txt
@@ -1,3 +1,4 @@
 line 1
-line 2
+line 2 modified
+line 2.5 added
 line 3`;
  const parsedDiff = DiffParser.parseUnifiedDiff(sampleDiff, 'file.txt');
  console.log('✓ DiffParser works. Additions:', parsedDiff.additions, 'Deletions:', parsedDiff.deletions);
  if (parsedDiff.additions !== 2 || parsedDiff.deletions !== 1) {
    throw new Error('DiffParser addition/deletion counts mismatched');
  }

  // 4. BranchParser check
  const branches = await BranchParser.getBranches(repoPath);
  console.log('✓ BranchParser works. Total branches:', branches.length);

  // 5. CommitParser check
  const commits = await CommitParser.getCommits(repoPath);
  console.log('✓ CommitParser works. Total commits in repo:', commits.length);

  console.log('🎉 All Git Engine tests passed successfully!');
}

testGitEngine().catch(err => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
