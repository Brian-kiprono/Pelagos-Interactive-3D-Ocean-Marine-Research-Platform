import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  FileCheck,
  History,
  Lock,
  LogOut,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { usePlatform } from '@/src/app/providers/PlatformContext';
import { SPECIES_DATA } from '@/src/data/species/speciesData';
import { EXPEDITIONS_DATA } from '@/src/data/expeditions/expeditionsData';
import { DISCOVERIES_DATA } from '@/src/data/discoveries/discoveriesData';
import { OCEAN_LOCATIONS } from '@/src/data/oceans/oceansData';
import { authService } from '@/src/services/auth/authService';
import {
  storageService,
  type StoredMediaMetadata,
} from '@/src/services/storage/storageService';

export const ResearcherVaultView: React.FC = () => {
  const {
    authSession,
    loginDemo,
    registerDemo,
    logoutDemo,
    collection,
    openSpeciesDetail,
    openExpeditionDetail,
    openDiscoveryDetail,
    setRoute,
  } = usePlatform();

  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [institution, setInstitution] = useState('');
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [uploads, setUploads] = useState<StoredMediaMetadata[]>([]);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState<string | null>(null);
  const [visibility, setVisibility] = useState<'public' | 'private-researcher'>(
    'private-researcher',
  );

  useEffect(() => {
    storageService.listDemoUploads().then(setUploads);
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthMsg(null);
    try {
      if (authTab === 'login') {
        await loginDemo(email, password);
        setAuthMsg('Signed into Local Demo profile.');
      } else {
        await registerDemo({ email, displayName, institution, password });
        setAuthMsg('Created Local Demo researcher profile.');
      }
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication validation failed.');
    }
  };

  const handlePasswordReset = async () => {
    setAuthError(null);
    try {
      const res = await authService.requestPasswordReset(email);
      setAuthMsg(res.message);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Enter a valid email first.');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadErr(null);
    setUploadMsg(null);
    try {
      const record = await storageService.stageValidatedUpload(file, visibility);
      setUploads((prev) => [record, ...prev]);
      setUploadMsg(
        `Validated "${record.fileName}" (${record.mimeType}). Ready for signed upload when R2/Firebase/Supabase Storage is connected.`,
      );
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'File validation rejected.');
    }
    e.target.value = '';
  };

  const handleRemoveUpload = async (id: string) => {
    await storageService.removeDemoUpload(id);
    setUploads((prev) => prev.filter((u) => u.id !== id));
  };

  return (
    <main id="main-content" className="min-h-screen bg-[#060D17] py-10">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-medium tracking-wider text-teal-300 uppercase">
            Researcher Field Log & Backend Architecture Sandbox
          </p>
          <h1 className="mt-1.5 text-3xl font-bold text-slate-50 sm:text-4xl">
            Saved Observations, Profile & Media Validation
          </h1>
          <p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs leading-relaxed text-amber-200">
            {authSession.notice}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Auth Profile / Session */}
          <section className="rounded-xl border border-slate-800 bg-[#0B1524] p-6 lg:col-span-5">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-teal-300" aria-hidden="true" />
              <h2 className="text-lg font-bold text-slate-50">
                Researcher Session (Local Demo Adapter)
              </h2>
            </div>

            {authSession.user ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-lg border border-slate-800 bg-[#08101C] p-4">
                  <p className="text-xs text-teal-300">Active Local Profile</p>
                  <p className="mt-1 text-lg font-bold text-slate-50">
                    {authSession.user.displayName}
                  </p>
                  <p className="text-xs text-slate-400">{authSession.user.email}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {authSession.user.institution}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={logoutDemo}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-700 bg-[#101D30] px-4 py-2 text-xs font-medium text-slate-200 hover:border-orange-400/50 hover:text-white"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
                <div className="flex gap-1 rounded-lg bg-[#08101C] p-1">
                  <button
                    type="button"
                    onClick={() => setAuthTab('login')}
                    className={`flex-1 rounded-md py-1.5 text-xs font-medium ${
                      authTab === 'login'
                        ? 'bg-[#16263D] text-teal-300'
                        : 'text-slate-400'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthTab('register')}
                    className={`flex-1 rounded-md py-1.5 text-xs font-medium ${
                      authTab === 'register'
                        ? 'bg-[#16263D] text-teal-300'
                        : 'text-slate-400'
                    }`}
                  >
                    Create Profile
                  </button>
                </div>

                {authTab === 'register' && (
                  <>
                    <div>
                      <label className="block text-xs text-slate-300">Display Name</label>
                      <input
                        type="text"
                        required
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-700 bg-[#08101C] px-3 text-sm text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300">
                        Institution (Optional)
                      </label>
                      <input
                        type="text"
                        value={institution}
                        onChange={(e) => setInstitution(e.target.value)}
                        className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-700 bg-[#08101C] px-3 text-sm text-slate-100"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs text-slate-300">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-700 bg-[#08101C] px-3 text-sm text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-700 bg-[#08101C] px-3 text-sm text-slate-100"
                  />
                </div>

                {authError && <p className="text-xs text-orange-400">{authError}</p>}
                {authMsg && <p className="text-xs text-teal-300">{authMsg}</p>}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="submit"
                    className="min-h-[40px] rounded-lg bg-teal-400 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300"
                  >
                    {authTab === 'login' ? 'Sign In (Demo)' : 'Register (Demo)'}
                  </button>
                  <button
                    type="button"
                    onClick={handlePasswordReset}
                    className="text-xs text-slate-400 hover:text-slate-200"
                  >
                    Reset Password
                  </button>
                </div>
              </form>
            )}

            {/* Upload Validation Interface */}
            <div className="mt-8 border-t border-slate-800 pt-6">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-sky-400" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-slate-100">
                  Validated Field Media Staging (R2 / Storage Ready)
                </h3>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Enforces MIME allowlist (JPEG, PNG, WebP, GLB, PDF), 15 MB cap, filename sanitization, and blocks executables.
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <select
                  value={visibility}
                  onChange={(e) =>
                    setVisibility(e.target.value as 'public' | 'private-researcher')
                  }
                  aria-label="Media visibility scope"
                  className="min-h-[38px] rounded-lg border border-slate-700 bg-[#08101C] px-2.5 text-xs text-slate-200"
                >
                  <option value="private-researcher">Private Researcher Asset</option>
                  <option value="public">Public Archive Asset</option>
                </select>

                <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-[#101D30] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-teal-400/50">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Select File to Validate</span>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="sr-only"
                    accept=".jpg,.jpeg,.png,.webp,.glb,.pdf"
                  />
                </label>
              </div>

              {uploadErr && <p className="mt-2 text-xs text-orange-400">{uploadErr}</p>}
              {uploadMsg && <p className="mt-2 text-xs text-teal-300">{uploadMsg}</p>}

              {uploads.length > 0 && (
                <ul className="mt-3 divide-y divide-slate-800 rounded-lg border border-slate-800 bg-[#08101C]">
                  {uploads.map((u) => (
                    <li
                      key={u.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 truncate font-medium text-slate-200">
                          <FileCheck className="h-3.5 w-3.5 text-teal-300 shrink-0" />
                          <span className="truncate">{u.fileName}</span>
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {u.mimeType} · {(u.sizeBytes / 1024).toFixed(1)} KB · {u.visibility}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveUpload(u.id)}
                        aria-label={`Remove ${u.fileName}`}
                        className="text-slate-400 hover:text-orange-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Right: Saved Collections & Dive Log */}
          <section className="space-y-6 lg:col-span-7">
            <div className="rounded-xl border border-slate-800 bg-[#0B1524] p-6">
              <div className="flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-teal-300" aria-hidden="true" />
                <h2 className="text-lg font-bold text-slate-50">
                  Saved Research Bookmarks
                </h2>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                    Species ({collection.speciesIds.length})
                  </h3>
                  <div className="mt-2 space-y-1.5">
                    {collection.speciesIds.map((id) => {
                      const sp = SPECIES_DATA.find((s) => s.id === id);
                      if (!sp) return null;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => openSpeciesDetail(id)}
                          className="block text-left text-sm font-medium text-slate-200 hover:text-teal-300"
                        >
                          {sp.commonName}
                        </button>
                      );
                    })}
                    {collection.speciesIds.length === 0 && (
                      <p className="text-xs text-slate-500">No species bookmarked yet.</p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                    Locations ({collection.locationIds.length})
                  </h3>
                  <div className="mt-2 space-y-1.5">
                    {collection.locationIds.map((id) => {
                      const loc = OCEAN_LOCATIONS.find((l) => l.id === id);
                      if (!loc) return null;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setRoute('explore')}
                          className="block text-left text-sm font-medium text-slate-200 hover:text-teal-300"
                        >
                          {loc.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                    Expeditions ({collection.expeditionIds.length})
                  </h3>
                  <div className="mt-2 space-y-1.5">
                    {collection.expeditionIds.map((id) => {
                      const exp = EXPEDITIONS_DATA.find((e) => e.id === id);
                      if (!exp) return null;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => openExpeditionDetail(id)}
                          className="block text-left text-sm font-medium text-slate-200 hover:text-teal-300"
                        >
                          {exp.title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                    Discoveries ({collection.discoveryIds.length})
                  </h3>
                  <div className="mt-2 space-y-1.5">
                    {collection.discoveryIds.map((id) => {
                      const disc = DISCOVERIES_DATA.find((d) => d.id === id);
                      if (!disc) return null;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => openDiscoveryDetail(id)}
                          className="block text-left text-sm font-medium text-slate-200 hover:text-teal-300"
                        >
                          {disc.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Dive Exploration History */}
            <div className="rounded-xl border border-slate-800 bg-[#0B1524] p-6">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-sky-400" aria-hidden="true" />
                <h2 className="text-lg font-bold text-slate-50">Recent 3D Dive Log</h2>
              </div>
              {collection.explorationHistory.length === 0 ? (
                <p className="mt-3 text-xs text-slate-400">
                  Enter Dive 3D mode to automatically log your visited underwater ecosystems and target depths.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-slate-800/80 text-xs">
                  {collection.explorationHistory.map((h, i) => (
                    <li key={`${h.timestamp}-${i}`} className="flex items-center justify-between py-2.5">
                      <div>
                        <p className="font-medium text-slate-200">{h.locationName}</p>
                        <p className="text-slate-500">
                          {new Date(h.timestamp).toLocaleString()}
                        </p>
                      </div>
                      <span className="font-mono text-teal-300 tabular-nums">
                        {h.maxDepthReachedM} m
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};
