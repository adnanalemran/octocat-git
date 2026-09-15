import { GitFlowConfig, GitFlowType } from '../../shared/types';
import { gitRunner } from './GitRunner';
import { BranchParser } from './BranchParser';

export class GitFlowService {
  public static async getConfig(repoPath: string): Promise<GitFlowConfig> {
    const branches = await BranchParser.getBranches(repoPath);
    const branchNames = branches.map(b => b.name);

    // Default configuration
    const config: GitFlowConfig = {
      isInitialized: false,
      masterBranch: branchNames.includes('main') ? 'main' : branchNames.includes('master') ? 'master' : 'main',
      developBranch: 'develop',
      featurePrefix: 'feature/',
      releasePrefix: 'release/',
      hotfixPrefix: 'hotfix/',
      versionTagPrefix: 'v'
    };

    try {
      const res = await gitRunner.run(repoPath, ['config', '--get-regexp', '^gitflow\\.'], { allowFailure: true });
      if (res.exitCode === 0 && res.stdout.trim()) {
        const lines = res.stdout.split('\n');
        for (const line of lines) {
          const [key, ...rest] = line.trim().split(' ');
          const value = rest.join(' ');
          if (key === 'gitflow.branch.master' && value) config.masterBranch = value;
          if (key === 'gitflow.branch.develop' && value) config.developBranch = value;
          if (key === 'gitflow.prefix.feature' && value) config.featurePrefix = value;
          if (key === 'gitflow.prefix.release' && value) config.releasePrefix = value;
          if (key === 'gitflow.prefix.hotfix' && value) config.hotfixPrefix = value;
          if (key === 'gitflow.prefix.versiontag' && value) config.versionTagPrefix = value;
        }
        config.isInitialized = true;
      } else {
        // If develop and (main or master) exist, consider initialized
        if (branchNames.includes('develop') && (branchNames.includes('main') || branchNames.includes('master'))) {
          config.isInitialized = true;
        }
      }
    } catch {
      // Fallback
    }

    return config;
  }

  public static async init(repoPath: string, userConfig: Partial<GitFlowConfig> = {}): Promise<void> {
    const currentConfig = await this.getConfig(repoPath);
    const config: GitFlowConfig = {
      ...currentConfig,
      ...userConfig,
      isInitialized: true
    };

    const branches = await BranchParser.getBranches(repoPath);
    const branchNames = branches.map(b => b.name);

    // 1. Ensure master/production branch exists
    if (!branchNames.includes(config.masterBranch)) {
      if (branchNames.includes('master') && config.masterBranch === 'main') {
        // Rename master -> main
        await gitRunner.run(repoPath, ['branch', '-m', 'master', 'main']);
      } else if (branches.length > 0) {
        // Create from current
        await gitRunner.run(repoPath, ['branch', config.masterBranch]);
      }
    }

    // 2. Ensure develop branch exists
    if (!branchNames.includes(config.developBranch)) {
      await gitRunner.run(repoPath, ['branch', config.developBranch, config.masterBranch]);
    }

    // 3. Save Git config values
    await gitRunner.run(repoPath, ['config', 'gitflow.branch.master', config.masterBranch]);
    await gitRunner.run(repoPath, ['config', 'gitflow.branch.develop', config.developBranch]);
    await gitRunner.run(repoPath, ['config', 'gitflow.prefix.feature', config.featurePrefix]);
    await gitRunner.run(repoPath, ['config', 'gitflow.prefix.release', config.releasePrefix]);
    await gitRunner.run(repoPath, ['config', 'gitflow.prefix.hotfix', config.hotfixPrefix]);
    await gitRunner.run(repoPath, ['config', 'gitflow.prefix.versiontag', config.versionTagPrefix]);

    // Checkout develop as active integration branch
    await gitRunner.run(repoPath, ['checkout', config.developBranch]);
  }

  public static async start(repoPath: string, type: GitFlowType, name: string): Promise<void> {
    const config = await this.getConfig(repoPath);
    const cleanName = name.trim().replace(/\s+/g, '-');

    if (!cleanName) {
      throw new Error('Branch name cannot be empty');
    }

    let prefix = '';
    let baseBranch = '';

    switch (type) {
      case 'feature':
        prefix = config.featurePrefix;
        baseBranch = config.developBranch;
        break;
      case 'release':
        prefix = config.releasePrefix;
        baseBranch = config.developBranch;
        break;
      case 'hotfix':
        prefix = config.hotfixPrefix;
        baseBranch = config.masterBranch;
        break;
    }

    const fullBranchName = cleanName.startsWith(prefix) ? cleanName : `${prefix}${cleanName}`;

    // Checkout base branch first
    await gitRunner.run(repoPath, ['checkout', baseBranch]);
    // Create and checkout new branch
    await gitRunner.run(repoPath, ['checkout', '-b', fullBranchName, baseBranch]);
  }

  public static async finish(
    repoPath: string,
    type: GitFlowType,
    branchName: string,
    tagMessage?: string
  ): Promise<void> {
    const config = await this.getConfig(repoPath);

    if (type === 'feature') {
      // 1. Checkout develop
      await gitRunner.run(repoPath, ['checkout', config.developBranch]);
      // 2. Merge feature branch with --no-ff and --no-edit
      await gitRunner.run(repoPath, ['merge', '--no-ff', '--no-edit', '-m', `Merge branch '${branchName}' into ${config.developBranch}`, branchName]);
      // 3. Delete feature branch
      try {
        await gitRunner.run(repoPath, ['branch', '-d', branchName]);
      } catch {
        await gitRunner.run(repoPath, ['branch', '-D', branchName]);
      }
      return;
    }

    if (type === 'release') {
      const version = branchName.replace(config.releasePrefix, '');
      const tagName = `${config.versionTagPrefix}${version}`;

      // 1. Merge into production (main)
      await gitRunner.run(repoPath, ['checkout', config.masterBranch]);
      await gitRunner.run(repoPath, ['merge', '--no-ff', '--no-edit', '-m', `Merge branch '${branchName}' into ${config.masterBranch}`, branchName]);

      // 2. Tag production release
      const tagMsg = tagMessage || `Release ${version}`;
      await gitRunner.run(repoPath, ['tag', '-a', tagName, '-m', tagMsg], { allowFailure: true });

      // 3. Merge into develop
      await gitRunner.run(repoPath, ['checkout', config.developBranch]);
      await gitRunner.run(repoPath, ['merge', '--no-ff', '--no-edit', '-m', `Merge branch '${branchName}' into ${config.developBranch}`, branchName]);

      // 4. Delete release branch
      try {
        await gitRunner.run(repoPath, ['branch', '-d', branchName]);
      } catch {
        await gitRunner.run(repoPath, ['branch', '-D', branchName]);
      }
      return;
    }

    if (type === 'hotfix') {
      const version = branchName.replace(config.hotfixPrefix, '');
      const tagName = `${config.versionTagPrefix}${version}`;

      // 1. Merge into production (main)
      await gitRunner.run(repoPath, ['checkout', config.masterBranch]);
      await gitRunner.run(repoPath, ['merge', '--no-ff', '--no-edit', '-m', `Merge hotfix '${branchName}' into ${config.masterBranch}`, branchName]);

      // 2. Tag hotfix
      const tagMsg = tagMessage || `Hotfix ${version}`;
      await gitRunner.run(repoPath, ['tag', '-a', tagName, '-m', tagMsg], { allowFailure: true });

      // 3. Merge into develop
      await gitRunner.run(repoPath, ['checkout', config.developBranch]);
      await gitRunner.run(repoPath, ['merge', '--no-ff', '--no-edit', '-m', `Merge hotfix '${branchName}' into ${config.developBranch}`, branchName]);

      // 4. Delete hotfix branch
      try {
        await gitRunner.run(repoPath, ['branch', '-d', branchName]);
      } catch {
        await gitRunner.run(repoPath, ['branch', '-D', branchName]);
      }
      return;
    }
  }
}
