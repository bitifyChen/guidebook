import { describe, expect, it, vi } from 'vitest';
import {
  compareVersions,
  normalizeReleaseManifest,
  resolveUpdatePrompt,
  runUpdateSequence,
  UPDATE_DISMISS_COOLDOWN_MS,
} from '@/utils/appVersion';

describe('PWA app version policy', () => {
  it('compares numeric version parts instead of strings', () => {
    expect(compareVersions('1.2.10', '1.2.9')).toBe(1);
    expect(compareVersions('v1.2.0', '1.2.0')).toBe(0);
    expect(compareVersions('1.1.9', '1.2.0')).toBe(-1);
    expect(compareVersions('latest', '1.2.0')).toBeNull();
  });

  it('rejects malformed or impossible release manifests', () => {
    expect(
      normalizeReleaseManifest({ version: '1.2', minimumVersion: '1.0.0' })
    ).toBeNull();
    expect(
      normalizeReleaseManifest({ version: '1.0.0', minimumVersion: '1.1.0' })
    ).toBeNull();
  });

  it('returns optional, dismissed, and required prompt decisions', () => {
    const manifest = { version: '1.3.0', minimumVersion: '1.0.0' };
    expect(
      resolveUpdatePrompt({ currentVersion: '1.2.0', manifest }).type
    ).toBe('optional');
    expect(
      resolveUpdatePrompt({
        currentVersion: '1.2.0',
        manifest,
        dismissal: { version: '1.3.0', at: 1_000 },
        now: 1_000 + UPDATE_DISMISS_COOLDOWN_MS - 1,
      }).type
    ).toBe('none');
    expect(
      resolveUpdatePrompt({
        currentVersion: '1.2.0',
        manifest,
        dismissal: { version: '1.3.0', at: 1_000 },
        now: 1_000 + UPDATE_DISMISS_COOLDOWN_MS,
      }).type
    ).toBe('optional');
    expect(
      resolveUpdatePrompt({
        currentVersion: '0.9.0',
        manifest,
      }).type
    ).toBe('required');
  });
});

describe('PWA update sequence', () => {
  it('targets the waiting worker and reloads after it takes control', async () => {
    const worker = {};
    const update = vi.fn();
    const activateWaitingWorker = vi.fn().mockResolvedValue(true);
    const reload = vi.fn();
    await expect(
      runUpdateSequence({
        registration: { waiting: worker, update },
        activateWaitingWorker,
        waitForWaitingWorker: vi.fn(),
        reload,
      })
    ).resolves.toBe(true);
    expect(update).not.toHaveBeenCalled();
    expect(activateWaitingWorker).toHaveBeenCalledWith(worker);
    expect(reload).toHaveBeenCalledOnce();
  });

  it('keeps the current page when installation fails or times out', async () => {
    const reload = vi.fn();
    const activateWaitingWorker = vi.fn();
    await expect(
      runUpdateSequence({
        registration: {
          update: vi.fn().mockRejectedValue(new Error('offline')),
        },
        waitForWaitingWorker: vi.fn().mockResolvedValue(null),
        activateWaitingWorker,
        reload,
      })
    ).resolves.toBe(false);
    expect(activateWaitingWorker).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
  });

  it('keeps the current page when the waiting worker does not take control', async () => {
    const reload = vi.fn();
    await expect(
      runUpdateSequence({
        registration: { waiting: {} },
        activateWaitingWorker: vi.fn().mockResolvedValue(false),
        waitForWaitingWorker: vi.fn(),
        reload,
      })
    ).resolves.toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});
