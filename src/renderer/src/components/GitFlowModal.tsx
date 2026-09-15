import React, { useState, useEffect } from 'react';
import { 
  GitFork, 
  X, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  Tag, 
  Zap, 
  Flame, 
  Package, 
  ShieldCheck, 
  ChevronRight,
  GitBranch as GitBranchIcon,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useGitStore } from '../stores/useGitStore';
import { GitFlowType } from '@shared/types';

export const GitFlowModal: React.FC = () => {
  const {
    isGitFlowModalOpen,
    setGitFlowModalOpen,
    gitFlowConfig,
    branches,
    status,
    initGitFlow,
    startGitFlow,
    finishGitFlow,
    isLoading,
    error: storeError
  } = useGitStore();

  const [activeTab, setActiveTab] = useState<'start-feature' | 'finish-feature' | 'start-release' | 'finish-release' | 'start-hotfix' | 'finish-hotfix'>('start-feature');
  const [localError, setLocalError] = useState<string | null>(null);
  
  // Init Form State
  const [initMaster, setInitMaster] = useState(gitFlowConfig?.masterBranch || 'main');
  const [initDevelop, setInitDevelop] = useState(gitFlowConfig?.developBranch || 'develop');
  const [initFeature, setInitFeature] = useState(gitFlowConfig?.featurePrefix || 'feature/');
  const [initRelease, setInitRelease] = useState(gitFlowConfig?.releasePrefix || 'release/');
  const [initHotfix, setInitHotfix] = useState(gitFlowConfig?.hotfixPrefix || 'hotfix/');

  // Action Form States
  const [featureName, setFeatureName] = useState('');
  const [selectedFeature, setSelectedFeature] = useState('');
  
  const [releaseVersion, setReleaseVersion] = useState('');
  const [selectedRelease, setSelectedRelease] = useState('');
  const [releaseTagMessage, setReleaseTagMessage] = useState('');

  const [hotfixName, setHotfixName] = useState('');
  const [selectedHotfix, setSelectedHotfix] = useState('');
  const [hotfixTagMessage, setHotfixTagMessage] = useState('');

  const featurePrefix = gitFlowConfig?.featurePrefix || 'feature/';
  const releasePrefix = gitFlowConfig?.releasePrefix || 'release/';
  const hotfixPrefix = gitFlowConfig?.hotfixPrefix || 'hotfix/';

  const featureBranches = branches.filter(b => !b.isRemote && b.name.startsWith(featurePrefix));
  const releaseBranches = branches.filter(b => !b.isRemote && b.name.startsWith(releasePrefix));
  const hotfixBranches = branches.filter(b => !b.isRemote && b.name.startsWith(hotfixPrefix));

  const currentBranch = status?.currentBranch || '';

  // Auto-detect if current branch is a candidate
  const initialFeatureSelect = selectedFeature || (currentBranch.startsWith(featurePrefix) ? currentBranch : featureBranches[0]?.name || '');
  const initialReleaseSelect = selectedRelease || (currentBranch.startsWith(releasePrefix) ? currentBranch : releaseBranches[0]?.name || '');
  const initialHotfixSelect = selectedHotfix || (currentBranch.startsWith(hotfixPrefix) ? currentBranch : hotfixBranches[0]?.name || '');

  // Synchronize initial selections and switch to Finish tab if user is on a feature branch
  useEffect(() => {
    if (isGitFlowModalOpen) {
      setLocalError(null);
      if (currentBranch.startsWith(featurePrefix)) {
        setSelectedFeature(currentBranch);
        setActiveTab('finish-feature');
      } else if (featureBranches.length > 0 && !selectedFeature) {
        setSelectedFeature(featureBranches[0].name);
      }

      if (currentBranch.startsWith(releasePrefix)) {
        setSelectedRelease(currentBranch);
        setActiveTab('finish-release');
      } else if (releaseBranches.length > 0 && !selectedRelease) {
        setSelectedRelease(releaseBranches[0].name);
      }

      if (currentBranch.startsWith(hotfixPrefix)) {
        setSelectedHotfix(currentBranch);
        setActiveTab('finish-hotfix');
      } else if (hotfixBranches.length > 0 && !selectedHotfix) {
        setSelectedHotfix(hotfixBranches[0].name);
      }
    }
  }, [isGitFlowModalOpen, currentBranch, featureBranches.length, releaseBranches.length, hotfixBranches.length]);

  if (!isGitFlowModalOpen) return null;

  const activeError = localError || storeError;

  const handleInit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    try {
      await initGitFlow({
        masterBranch: initMaster,
        developBranch: initDevelop,
        featurePrefix: initFeature,
        releasePrefix: initRelease,
        hotfixPrefix: initHotfix,
        versionTagPrefix: 'v'
      });
    } catch (err: any) {
      setLocalError(err.message || 'Failed to initialize Git Flow');
    }
  };

  const handleStartFeature = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!featureName.trim()) return;
    setLocalError(null);
    try {
      await startGitFlow('feature', featureName);
      setFeatureName('');
    } catch (err: any) {
      setLocalError(err.message || 'Failed to start feature branch');
    }
  };

  const handleFinishFeature = async (e: React.FormEvent) => {
    e.preventDefault();
    const branchToFinish = selectedFeature || initialFeatureSelect;
    if (!branchToFinish) return;
    setLocalError(null);
    try {
      await finishGitFlow('feature', branchToFinish);
    } catch (err: any) {
      setLocalError(err.message || `Failed to merge feature '${branchToFinish}' into ${gitFlowConfig?.developBranch || 'develop'}`);
    }
  };

  const handleStartRelease = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!releaseVersion.trim()) return;
    setLocalError(null);
    try {
      await startGitFlow('release', releaseVersion);
      setReleaseVersion('');
    } catch (err: any) {
      setLocalError(err.message || 'Failed to start release');
    }
  };

  const handleFinishRelease = async (e: React.FormEvent) => {
    e.preventDefault();
    const branchToFinish = selectedRelease || initialReleaseSelect;
    if (!branchToFinish) return;
    setLocalError(null);
    try {
      await finishGitFlow('release', branchToFinish, releaseTagMessage);
      setReleaseTagMessage('');
    } catch (err: any) {
      setLocalError(err.message || `Failed to finish release '${branchToFinish}'`);
    }
  };

  const handleStartHotfix = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hotfixName.trim()) return;
    setLocalError(null);
    try {
      await startGitFlow('hotfix', hotfixName);
      setHotfixName('');
    } catch (err: any) {
      setLocalError(err.message || 'Failed to start hotfix');
    }
  };

  const handleFinishHotfix = async (e: React.FormEvent) => {
    e.preventDefault();
    const branchToFinish = selectedHotfix || initialHotfixSelect;
    if (!branchToFinish) return;
    setLocalError(null);
    try {
      await finishGitFlow('hotfix', branchToFinish, hotfixTagMessage);
      setHotfixTagMessage('');
    } catch (err: any) {
      setLocalError(err.message || `Failed to finish hotfix '${branchToFinish}'`);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 select-none animate-in fade-in-20"
      onClick={() => setGitFlowModalOpen(false)}
    >
      <div 
        className="w-full max-w-xl bg-white border border-zinc-200 rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 bg-[#fafafa]">
          <div className="flex items-center space-x-2.5">
            <div className="w-7 h-7 rounded-lg bg-zinc-900 flex items-center justify-center text-white">
              <GitFork className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-900">Git Flow Workflow</h3>
              <p className="text-[11px] text-zinc-500">Structured branching for production releases & features</p>
            </div>
          </div>
          <button
            onClick={() => setGitFlowModalOpen(false)}
            className="p-1 rounded text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* BODY: If Not Initialized -> Setup Wizard */}
        {!gitFlowConfig?.isInitialized ? (
          <form onSubmit={handleInit} className="p-6 space-y-4">
            <div className="p-3.5 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-900 space-y-1">
              <div className="font-semibold flex items-center space-x-1.5 text-blue-950">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>Initialize Git Flow in this Repository</span>
              </div>
              <p className="text-zinc-600 leading-relaxed text-[11px]">
                Git Flow standardizes repository development around <strong className="text-zinc-900">main</strong> (production) and <strong className="text-zinc-900">develop</strong> (active integration).
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-zinc-700 font-medium mb-1">Production Branch</label>
                <input
                  type="text"
                  value={initMaster}
                  onChange={(e) => setInitMaster(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-zinc-900 focus:outline-none focus:border-zinc-500 font-mono text-[11px]"
                />
                <span className="text-[10px] text-zinc-500 mt-1 block">Usually 'main' or 'master'</span>
              </div>

              <div>
                <label className="block text-zinc-700 font-medium mb-1">Development Branch</label>
                <input
                  type="text"
                  value={initDevelop}
                  onChange={(e) => setInitDevelop(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-zinc-900 focus:outline-none focus:border-zinc-500 font-mono text-[11px]"
                />
                <span className="text-[10px] text-zinc-500 mt-1 block">Integration branch (develop)</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs pt-1">
              <div>
                <label className="block text-zinc-600 font-medium mb-1 text-[11px]">Feature Prefix</label>
                <input
                  type="text"
                  value={initFeature}
                  onChange={(e) => setInitFeature(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-zinc-300 rounded-md text-zinc-800 focus:outline-none font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="block text-zinc-600 font-medium mb-1 text-[11px]">Release Prefix</label>
                <input
                  type="text"
                  value={initRelease}
                  onChange={(e) => setInitRelease(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-zinc-300 rounded-md text-zinc-800 focus:outline-none font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="block text-zinc-600 font-medium mb-1 text-[11px]">Hotfix Prefix</label>
                <input
                  type="text"
                  value={initHotfix}
                  onChange={(e) => setInitHotfix(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-zinc-300 rounded-md text-zinc-800 focus:outline-none font-mono text-[11px]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-4 border-t border-zinc-200">
              <button
                type="button"
                onClick={() => setGitFlowModalOpen(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-xs font-semibold text-white shadow-sm"
              >
                <span>Initialize Git Flow</span>
                <CheckCircle2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        ) : (
          /* BODY: Initialized -> Action Tabs */
          <div className="flex flex-col">
            {/* Action Navigation Tabs */}
            <div className="flex items-center border-b border-zinc-200 bg-[#fafafa] px-4 overflow-x-auto text-xs font-medium">
              <button
                onClick={() => { setActiveTab('start-feature'); setLocalError(null); }}
                className={`py-3 px-3 border-b-2 flex items-center space-x-1.5 transition-colors whitespace-nowrap ${
                  activeTab === 'start-feature'
                    ? 'border-purple-600 text-purple-700 font-semibold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-purple-600" />
                <span>Start Feature</span>
              </button>

              <button
                onClick={() => { setActiveTab('finish-feature'); setLocalError(null); }}
                className={`py-3 px-3 border-b-2 flex items-center space-x-1.5 transition-colors whitespace-nowrap ${
                  activeTab === 'finish-feature'
                    ? 'border-purple-600 text-purple-700 font-semibold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" />
                <span>Finish Feature</span>
              </button>

              <button
                onClick={() => { setActiveTab('start-release'); setLocalError(null); }}
                className={`py-3 px-3 border-b-2 flex items-center space-x-1.5 transition-colors whitespace-nowrap ${
                  activeTab === 'start-release'
                    ? 'border-amber-600 text-amber-800 font-semibold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <Package className="w-3.5 h-3.5 text-amber-600" />
                <span>Start Release</span>
              </button>

              <button
                onClick={() => { setActiveTab('finish-release'); setLocalError(null); }}
                className={`py-3 px-3 border-b-2 flex items-center space-x-1.5 transition-colors whitespace-nowrap ${
                  activeTab === 'finish-release'
                    ? 'border-amber-600 text-amber-800 font-semibold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <Tag className="w-3.5 h-3.5 text-amber-600" />
                <span>Finish Release</span>
              </button>

              <button
                onClick={() => { setActiveTab('start-hotfix'); setLocalError(null); }}
                className={`py-3 px-3 border-b-2 flex items-center space-x-1.5 transition-colors whitespace-nowrap ${
                  activeTab === 'start-hotfix'
                    ? 'border-rose-600 text-rose-700 font-semibold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-rose-600" />
                <span>Start Hotfix</span>
              </button>

              <button
                onClick={() => { setActiveTab('finish-hotfix'); setLocalError(null); }}
                className={`py-3 px-3 border-b-2 flex items-center space-x-1.5 transition-colors whitespace-nowrap ${
                  activeTab === 'finish-hotfix'
                    ? 'border-rose-600 text-rose-700 font-semibold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-rose-600" />
                <span>Finish Hotfix</span>
              </button>
            </div>

            {/* TAB PANELS */}
            <div className="p-6 bg-white">
              {activeError && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 flex items-start space-x-2 text-xs text-red-700 animate-in fade-in-50">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold text-red-800">Git Flow Operation Failed</p>
                    <p className="text-[11px] text-red-600 mt-0.5 break-words font-mono leading-relaxed">{activeError}</p>
                  </div>
                </div>
              )}

              {/* TAB: START FEATURE */}
              {activeTab === 'start-feature' && (
                <form onSubmit={handleStartFeature} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                      Feature Name
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3 text-xs text-purple-700 font-mono">
                        {featurePrefix}
                      </span>
                      <input
                        type="text"
                        autoFocus
                        placeholder="booking-payment-flow"
                        value={featureName}
                        onChange={(e) => setFeatureName(e.target.value)}
                        className="w-full pl-20 pr-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-500 font-mono"
                      />
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-1.5">
                      Will branch off <strong className="text-zinc-800">{gitFlowConfig.developBranch}</strong> and checkout automatically.
                    </p>
                  </div>

                  <div className="flex items-center justify-end space-x-2 pt-3 border-t border-zinc-200">
                    <button
                      type="button"
                      onClick={() => setGitFlowModalOpen(false)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!featureName.trim() || isLoading}
                      className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-xs font-semibold text-white shadow-sm disabled:opacity-40 transition-colors"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Creating...</span>
                        </>
                      ) : (
                        <>
                          <span>Start Feature</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* TAB: FINISH FEATURE */}
              {activeTab === 'finish-feature' && (
                <form onSubmit={handleFinishFeature} className="space-y-4">
                  {featureBranches.length === 0 ? (
                    <div className="py-6 text-center text-xs text-zinc-500">
                      No active feature branches detected in this repository.
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                        Select Feature Branch to Finish
                      </label>
                      <select
                        value={selectedFeature || initialFeatureSelect}
                        onChange={(e) => setSelectedFeature(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-zinc-500 font-mono"
                      >
                        {featureBranches.map(b => (
                          <option key={b.name} value={b.name}>{b.name}</option>
                        ))}
                      </select>
                      <p className="text-[11px] text-zinc-500 mt-2 leading-relaxed">
                        Finishing this feature will merge changes into <strong className="text-zinc-800">{gitFlowConfig.developBranch}</strong> (with a merge commit) and delete the feature branch.
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-end space-x-2 pt-3 border-t border-zinc-200">
                    <button
                      type="button"
                      onClick={() => setGitFlowModalOpen(false)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={featureBranches.length === 0 || isLoading}
                      className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-xs font-semibold text-white shadow-sm disabled:opacity-40 transition-colors"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Finishing...</span>
                        </>
                      ) : (
                        <>
                          <span>Finish Feature</span>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* TAB: START RELEASE */}
              {activeTab === 'start-release' && (
                <form onSubmit={handleStartRelease} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                      Release Version
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3 text-xs text-amber-700 font-mono">
                        {releasePrefix}
                      </span>
                      <input
                        type="text"
                        autoFocus
                        placeholder="1.0.0"
                        value={releaseVersion}
                        onChange={(e) => setReleaseVersion(e.target.value)}
                        className="w-full pl-20 pr-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-500 font-mono"
                      />
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-1.5">
                      Will branch off <strong className="text-zinc-800">{gitFlowConfig.developBranch}</strong> for stabilization before merging to production.
                    </p>
                  </div>

                  <div className="flex items-center justify-end space-x-2 pt-3 border-t border-zinc-200">
                    <button
                      type="button"
                      onClick={() => setGitFlowModalOpen(false)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!releaseVersion.trim() || isLoading}
                      className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-xs font-semibold text-white shadow-sm disabled:opacity-40 transition-colors"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Creating...</span>
                        </>
                      ) : (
                        <>
                          <span>Start Release</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* TAB: FINISH RELEASE */}
              {activeTab === 'finish-release' && (
                <form onSubmit={handleFinishRelease} className="space-y-4">
                  {releaseBranches.length === 0 ? (
                    <div className="py-6 text-center text-xs text-zinc-500">
                      No active release branches found.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                          Select Release Branch to Finish
                        </label>
                        <select
                          value={selectedRelease || initialReleaseSelect}
                          onChange={(e) => setSelectedRelease(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-zinc-500 font-mono"
                        >
                          {releaseBranches.map(b => (
                            <option key={b.name} value={b.name}>{b.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-700 mb-1">
                          Tag Annotation / Release Notes
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Production release v1.0.0"
                          value={releaseTagMessage}
                          onChange={(e) => setReleaseTagMessage(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-zinc-500"
                        />
                      </div>

                      <p className="text-[11px] text-zinc-500 leading-relaxed">
                        Finishing this release will merge into <strong className="text-zinc-800">{gitFlowConfig.masterBranch}</strong> (tagged), merge back into <strong className="text-zinc-800">{gitFlowConfig.developBranch}</strong>, and delete the release branch.
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-end space-x-2 pt-3 border-t border-zinc-200">
                    <button
                      type="button"
                      onClick={() => setGitFlowModalOpen(false)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={releaseBranches.length === 0 || isLoading}
                      className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-xs font-semibold text-white shadow-sm disabled:opacity-40 transition-colors"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Finishing...</span>
                        </>
                      ) : (
                        <>
                          <span>Finish Release</span>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* TAB: START HOTFIX */}
              {activeTab === 'start-hotfix' && (
                <form onSubmit={handleStartHotfix} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                      Hotfix Name / Version
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3 text-xs text-rose-700 font-mono">
                        {hotfixPrefix}
                      </span>
                      <input
                        type="text"
                        autoFocus
                        placeholder="critical-payment-patch"
                        value={hotfixName}
                        onChange={(e) => setHotfixName(e.target.value)}
                        className="w-full pl-20 pr-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-500 font-mono"
                      />
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-1.5">
                      Branches directly off <strong className="text-zinc-800">{gitFlowConfig.masterBranch}</strong> for urgent production fixes.
                    </p>
                  </div>

                  <div className="flex items-center justify-end space-x-2 pt-3 border-t border-zinc-200">
                    <button
                      type="button"
                      onClick={() => setGitFlowModalOpen(false)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!hotfixName.trim() || isLoading}
                      className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white shadow-sm disabled:opacity-40 transition-colors"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Creating...</span>
                        </>
                      ) : (
                        <>
                          <span>Start Hotfix</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* TAB: FINISH HOTFIX */}
              {activeTab === 'finish-hotfix' && (
                <form onSubmit={handleFinishHotfix} className="space-y-4">
                  {hotfixBranches.length === 0 ? (
                    <div className="py-6 text-center text-xs text-zinc-500">
                      No active hotfix branches found.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                          Select Hotfix Branch to Finish
                        </label>
                        <select
                          value={selectedHotfix || initialHotfixSelect}
                          onChange={(e) => setSelectedHotfix(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-zinc-500 font-mono"
                        >
                          {hotfixBranches.map(b => (
                            <option key={b.name} value={b.name}>{b.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-700 mb-1">
                          Tag Annotation / Patch Message
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Critical security hotfix patch"
                          value={hotfixTagMessage}
                          onChange={(e) => setHotfixTagMessage(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-zinc-500"
                        />
                      </div>

                      <p className="text-[11px] text-zinc-500 leading-relaxed">
                        Finishing this hotfix merges directly into <strong className="text-zinc-800">{gitFlowConfig.masterBranch}</strong> (tagged), merges into <strong className="text-zinc-800">{gitFlowConfig.developBranch}</strong>, and deletes the hotfix branch.
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-end space-x-2 pt-3 border-t border-zinc-200">
                    <button
                      type="button"
                      onClick={() => setGitFlowModalOpen(false)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={hotfixBranches.length === 0 || isLoading}
                      className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white shadow-sm disabled:opacity-40 transition-colors"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Finishing...</span>
                        </>
                      ) : (
                        <>
                          <span>Finish Hotfix</span>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
