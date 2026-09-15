import { 
  GitApi, 
  GitCommandLog, 
  GitCommit, 
  GitBranch, 
  GitStatusSummary, 
  GitFileDiff, 
  GitRepositoryInfo, 
  GitFileStatus,
  GitBranchCompareFile,
  GitBranchDiffSummary
} from '@shared/types';

// Mock data generator for browser preview if running outside Electron
const mockStatus: GitStatusSummary = {
  repoPath: 'C:\\Projects\\devizur-booking-backend',
  currentBranch: 'develop',
  trackingBranch: 'origin/develop',
  ahead: 2,
  behind: 0,
  hasConflicts: false,
  stagedFiles: [
    { path: 'src/payment/Stripe.ts', status: 'added', isStaged: true },
    { path: 'src/payment/types.ts', status: 'added', isStaged: true }
  ],
  unstagedFiles: [
    { path: 'src/components/Booking.tsx', status: 'modified', isStaged: false },
    { path: 'src/services/bookingApi.ts', status: 'modified', isStaged: false },
    { path: 'src/config/gateway.json', status: 'deleted', isStaged: false }
  ],
  untrackedFiles: [
    { path: 'tests/payment/stripe.test.ts', status: 'untracked', isStaged: false },
    { path: 'docs/payment-flow.md', status: 'untracked', isStaged: false }
  ]
};

const mockCommits: GitCommit[] = [
  {
    hash: '8f921ea3b491295b9c2b489a24d55b0185e49201',
    shortHash: '8f921ea',
    parents: ['1a38b4d', '6e9f02c'],
    author: 'Adnan Al-Emran',
    email: 'adnan@devizur.com',
    timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    relativeDate: '12 min ago',
    subject: 'Merge branch \'feature/payment\' into develop',
    body: 'Integrated Stripe webhook handler and booking reservation state machine',
    refs: [{ type: 'head', name: 'HEAD' }, { type: 'branch', name: 'develop' }],
    lane: 0
  },
  {
    hash: '6e9f02c4b8109d93a7c514801e09c48b29c91f0a',
    shortHash: '6e9f02c',
    parents: ['4b19da2'],
    author: 'Adnan Al-Emran',
    email: 'adnan@devizur.com',
    timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    relativeDate: '45 min ago',
    subject: 'feat: add booking payment gateway with webhook verification',
    body: 'Implements Stripe checkout session creation and signature verification',
    refs: [{ type: 'branch', name: 'feature/payment' }],
    lane: 1
  },
  {
    hash: '4b19da2180c4109fa7bc81048a09bc588c719e0b',
    shortHash: '4b19da2',
    parents: ['1a38b4d'],
    author: 'Sarah Chen',
    email: 'sarah@devizur.com',
    timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    relativeDate: '2 hours ago',
    subject: 'refactor(api): extract payment types and validation schemas',
    body: 'Clean up interfaces for Stripe and PayPal integrations',
    refs: [],
    lane: 1
  },
  {
    hash: '1a38b4d9980a312891bb09c8491cba0991823bc1',
    shortHash: '1a38b4d',
    parents: ['9c82ab1'],
    author: 'Adnan Al-Emran',
    email: 'adnan@devizur.com',
    timestamp: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    relativeDate: '6 hours ago',
    subject: 'fix: handle concurrency locks during seat reservation',
    body: 'Add transaction isolation level for booking checkout locks',
    refs: [{ type: 'remote-branch', name: 'origin/develop' }],
    lane: 0
  },
  {
    hash: '9c82ab1589c381a980bb291a823901ba81920ac3',
    shortHash: '9c82ab1',
    parents: ['3e819fa'],
    author: 'David Miller',
    email: 'david@devizur.com',
    timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    relativeDate: 'Yesterday',
    subject: 'chore: bump dependencies and enable strict TypeScript checks',
    body: 'Updated react, electron, and vite dependencies',
    refs: [{ type: 'tag', name: 'v0.9.4' }],
    lane: 0
  },
  {
    hash: '3e819fa10948ac77b901ba48109823ac192830ad',
    shortHash: '3e819fa',
    parents: [],
    author: 'Adnan Al-Emran',
    email: 'adnan@devizur.com',
    timestamp: new Date(Date.now() - 3 * 86400 * 1000).toISOString(),
    relativeDate: '3 days ago',
    subject: 'Initial commit: setup project scaffold and architecture',
    body: 'Baseline repository configuration',
    refs: [{ type: 'branch', name: 'main' }, { type: 'remote-branch', name: 'origin/main' }],
    lane: 0
  }
];

const mockBranches: GitBranch[] = [
  { name: 'develop', isCurrent: true, isRemote: false, upstream: 'origin/develop', ahead: 2, behind: 0, commitHash: '8f921ea', lastCommitSubject: 'Merge branch \'feature/payment\'' },
  { name: 'main', isCurrent: false, isRemote: false, upstream: 'origin/main', ahead: 0, behind: 4, commitHash: '3e819fa', lastCommitSubject: 'Initial commit' },
  { name: 'feature/payment', isCurrent: false, isRemote: false, commitHash: '6e9f02c', lastCommitSubject: 'feat: add booking payment gateway' },
  { name: 'feature/booking-modal', isCurrent: false, isRemote: false, commitHash: '4b19da2', lastCommitSubject: 'refactor(api): extract payment types' },
  { name: 'origin/develop', isCurrent: false, isRemote: true, commitHash: '1a38b4d' },
  { name: 'origin/main', isCurrent: false, isRemote: true, commitHash: '3e819fa' }
];

const mockRecentRepos: GitRepositoryInfo[] = [
  { path: 'C:\\Projects\\devizur-booking-backend', name: 'devizur-booking-backend', currentBranch: 'develop', clean: false, lastOpened: Date.now() },
  { path: 'C:\\Projects\\gitflow', name: 'gitflow', currentBranch: 'main', clean: true, lastOpened: Date.now() - 3600000 },
  { path: 'C:\\Projects\\bangladesh', name: 'bangladesh', currentBranch: 'main', clean: true, lastOpened: Date.now() - 7200000 }
];

const mockSampleDiff: GitFileDiff = {
  filePath: 'src/components/Booking.tsx',
  isBinary: false,
  additions: 8,
  deletions: 3,
  hunks: [
    {
      header: '@@ -18,12 +18,17 @@ export function BookingModal({ bookingId }: BookingModalProps) {',
      oldStart: 18,
      oldLines: 12,
      newStart: 18,
      newLines: 17,
      lines: [
        { type: 'context', content: '  const [loading, setLoading] = useState(false);', oldLineNumber: 18, newLineNumber: 18 },
        { type: 'context', content: '  const [error, setError] = useState<string | null>(null);', oldLineNumber: 19, newLineNumber: 19 },
        { type: 'delete', content: '  const booking = await getBooking(bookingId);', oldLineNumber: 20 },
        { type: 'delete', content: '  if (!booking) return null;', oldLineNumber: 21 },
        { type: 'add', content: '  const { data: booking, isLoading } = useBooking(bookingId);', newLineNumber: 20 },
        { type: 'add', content: '  const { initiateStripeCheckout } = usePayment();', newLineNumber: 21 },
        { type: 'add', content: '', newLineNumber: 22 },
        { type: 'add', content: '  const handleConfirm = async () => {', newLineNumber: 23 },
        { type: 'add', content: '    if (!booking) return;', newLineNumber: 24 },
        { type: 'add', content: '    await initiateStripeCheckout({ bookingId: booking.id });', newLineNumber: 25 },
        { type: 'add', content: '  };', newLineNumber: 26 },
        { type: 'context', content: '', oldLineNumber: 22, newLineNumber: 27 },
        { type: 'context', content: '  return (', oldLineNumber: 23, newLineNumber: 28 },
        { type: 'delete', content: '    <div className="p-4 rounded-lg bg-gray-900">', oldLineNumber: 24 },
        { type: 'add', content: '    <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl backdrop-blur-xl">', newLineNumber: 29 },
        { type: 'context', content: '      <BookingHeader title={booking?.title} />', oldLineNumber: 25, newLineNumber: 30 }
      ]
    }
  ]
};

// Fallback implementation if running outside electron or in standard browser
const mockApi: GitApi = {
  openDirectoryDialog: async () => 'C:\\Projects\\devizur-booking-backend',
  validateRepository: async () => true,
  getRecentRepositories: async () => mockRecentRepos,
  removeRecentRepository: async () => {},
  getStatus: async () => mockStatus,
  stageFile: async () => {},
  unstageFile: async () => {},
  stageAll: async () => {},
  unstageAll: async () => {},
  discardFileChanges: async () => {},
  getCommits: async () => mockCommits,
  getCommitDetails: async (_, hash) => {
    const commit = mockCommits.find(c => c.hash === hash || c.shortHash === hash) || mockCommits[0];
    const files: GitFileStatus[] = [
      { path: 'src/components/Booking.tsx', status: 'modified', isStaged: false },
      { path: 'src/payment/Stripe.ts', status: 'added', isStaged: false },
      { path: 'src/payment/types.ts', status: 'added', isStaged: false }
    ];
    return { commit, files };
  },
  createCommit: async () => {},
  getFileDiff: async () => mockSampleDiff,
  getBranches: async () => mockBranches,
  checkoutBranch: async () => {},
  createBranch: async () => {},
  deleteBranch: async (_repoPath, branchName) => {
    const idx = mockBranches.findIndex(b => b.name === branchName);
    if (idx !== -1) mockBranches.splice(idx, 1);
  },
  mergeBranch: async (_repoPath, branchName, noFastForward, message) => {
    const current = mockStatus.currentBranch;
    const msg = message?.trim() || `Merge branch '${branchName}' into ${current}`;
    const newCommit: GitCommit = {
      hash: `${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`,
      shortHash: Math.random().toString(16).slice(2, 9),
      parents: [mockCommits[0]?.hash || '', 'mock-parent'],
      author: 'Adnan Al-Emran',
      email: 'adnan@devizur.com',
      timestamp: new Date().toISOString(),
      relativeDate: 'Just now',
      subject: msg,
      body: `Merged branch ${branchName} with ${noFastForward ? '--no-ff' : 'fast-forward'}`,
      refs: [{ type: 'branch', name: current }],
      lane: 0
    };
    mockCommits.unshift(newCommit);
  },
  getGitFlowConfig: async () => ({
    isInitialized: true,
    masterBranch: 'main',
    developBranch: 'develop',
    featurePrefix: 'feature/',
    releasePrefix: 'release/',
    hotfixPrefix: 'hotfix/',
    versionTagPrefix: 'v'
  }),
  initGitFlow: async () => {},
  startGitFlow: async (_repoPath, type, name) => {
    const prefix = type === 'feature' ? 'feature/' : type === 'release' ? 'release/' : 'hotfix/';
    const fullName = name.startsWith(prefix) ? name : `${prefix}${name}`;
    mockBranches.push({
      name: fullName,
      isCurrent: true,
      isRemote: false,
      commitHash: mockCommits[0]?.shortHash || '8f921ea',
      lastCommitSubject: `Started ${type} ${fullName}`
    });
    mockStatus.currentBranch = fullName;
  },
  finishGitFlow: async (_repoPath, type, branchName, tagMessage) => {
    const current = type === 'feature' ? 'develop' : 'main';
    const newCommit: GitCommit = {
      hash: `${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`,
      shortHash: Math.random().toString(16).slice(2, 9),
      parents: [mockCommits[0]?.hash || '', 'mock-parent'],
      author: 'Adnan Al-Emran',
      email: 'adnan@devizur.com',
      timestamp: new Date().toISOString(),
      relativeDate: 'Just now',
      subject: `Merge ${type} '${branchName}' into ${current}`,
      body: tagMessage || `Finished ${type} branch ${branchName}`,
      refs: [{ type: 'branch', name: current }],
      lane: 0
    };
    mockCommits.unshift(newCommit);
    const idx = mockBranches.findIndex(b => b.name === branchName);
    if (idx !== -1) mockBranches.splice(idx, 1);
    mockStatus.currentBranch = current;
  },
  compareBranches: async (_repoPath, baseBranch, compareBranch) => {
    const isReverse = baseBranch.includes('feature') || baseBranch.includes('develop');
    const ahead = mockCommits.slice(0, 2);
    const behind = mockCommits.slice(2, 3);
    const mockFiles: GitBranchCompareFile[] = [
      {
        path: 'src/renderer/src/features/diff/DiffViewer.tsx',
        status: 'modified',
        isStaged: false,
        additions: 42,
        deletions: 12
      },
      {
        path: 'src/main/git/BranchCompareService.ts',
        status: 'added',
        isStaged: false,
        additions: 180,
        deletions: 0
      },
      {
        path: 'src/renderer/src/components/BranchCompareModal.tsx',
        status: 'added',
        isStaged: false,
        additions: 320,
        deletions: 0
      },
      {
        path: 'legacy-utils.ts',
        status: 'deleted',
        isStaged: false,
        additions: 0,
        deletions: 65
      }
    ];
    return {
      baseBranch,
      compareBranch,
      aheadCommits: isReverse ? behind : ahead,
      behindCommits: isReverse ? ahead : behind,
      files: mockFiles,
      stats: {
        aheadCount: (isReverse ? behind : ahead).length,
        behindCount: (isReverse ? ahead : behind).length,
        filesCount: mockFiles.length,
        additions: 542,
        deletions: 77
      }
    };
  },
  getBranchFileDiff: async (_repoPath, baseBranch, compareBranch, filePath) => {
    return {
      filePath,
      isBinary: false,
      additions: 4,
      deletions: 2,
      hunks: [
        {
          header: `@@ -12,6 +12,8 @@ compare ${compareBranch} against ${baseBranch}`,
          oldStart: 12,
          oldLines: 6,
          newStart: 12,
          newLines: 8,
          lines: [
            { type: 'context', content: 'export interface BranchCompareOptions {', oldLineNumber: 12, newLineNumber: 12 },
            { type: 'delete', content: '-  mode: "default";', oldLineNumber: 13 },
            { type: 'add', content: '+  mode: "detailed-diff";', newLineNumber: 13 },
            { type: 'add', content: '+  includeFileStats: true;', newLineNumber: 14 },
            { type: 'context', content: '  swapDirectionAllowed: true;', oldLineNumber: 14, newLineNumber: 15 },
            { type: 'delete', content: '-  timeoutMs: 5000;', oldLineNumber: 15 },
            { type: 'add', content: '+  timeoutMs: 15000;', newLineNumber: 16 },
            { type: 'context', content: '}', oldLineNumber: 16, newLineNumber: 17 }
          ]
        }
      ]
    };
  },
  fetch: async () => {},
  pull: async () => {},
  push: async () => {},
  minimizeWindow: async () => {},
  maximizeWindow: async () => {},
  closeWindow: async () => {},
  openInTerminal: async () => {},
  openInVSCode: async () => {},
  onGitCommandLogged: () => () => {}
};

export const gitClient: GitApi = typeof window !== 'undefined' && window.gitAPI ? window.gitAPI : mockApi;
export const isElectron = typeof window !== 'undefined' && Boolean(window.gitAPI);
