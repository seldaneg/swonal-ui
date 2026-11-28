import fs from 'fs';
import path from 'path';
import { beforeEach, describe, expect, it } from 'vitest';
import { AccessoryGate, createAccessoryGate } from '../src/client/src/utils/accessoryGate';

describe('accessory gate: automatic attachment changes never land under load', () => {
  let engaged: boolean;
  let sent: string[];
  let gate: AccessoryGate;

  beforeEach(() => {
    engaged = false;
    sent = [];
    gate = createAccessoryGate(() => !engaged, (a) => sent.push(a));
  });

  it('sends an automatic change at once while resistance is off', () => {
    gate.apply('BAR');
    expect(sent).toEqual(['BAR']);
    expect(gate.pending).toBeNull();
    expect(gate.target).toBe('BAR');
  });

  it('holds an automatic change while engaged and sends it once resistance is off', () => {
    engaged = true;
    gate.apply('ROPE');
    gate.flush();
    expect(sent).toEqual([]);
    expect(gate.pending).toBe('ROPE');

    engaged = false;
    gate.flush();
    gate.flush();
    expect(sent).toEqual(['ROPE']);
    expect(gate.pending).toBeNull();
  });

  it("lets a lifter's pick replace a held change, so a later flush cannot undo it", () => {
    engaged = true;
    gate.apply('ROPE');
    gate.sendNow('BAR');
    engaged = false;
    gate.flush();
    expect(sent).toEqual(['BAR']);
    expect(gate.target).toBe('BAR');
  });

  it("sends a lifter's pick even while engaged", () => {
    engaged = true;
    gate.sendNow('BAR');
    expect(sent).toEqual(['BAR']);
    expect(gate.pending).toBeNull();
  });

  it('keeps only the latest held change and tracks it as the target', () => {
    engaged = true;
    gate.apply('ROPE');
    gate.apply('BAR');
    expect(gate.target).toBe('BAR');
    engaged = false;
    gate.flush();
    expect(sent).toEqual(['BAR']);
  });

  it('sends nothing on flush when nothing is held', () => {
    gate.flush();
    expect(sent).toEqual([]);
    expect(gate.target).toBeNull();
  });
});

describe('every web set_accessory goes through the gate', () => {
  const clientSrc = path.resolve(__dirname, '../src/client/src');
  const sourceFiles = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return sourceFiles(full);
      return /\.(ts|tsx|js|jsx)$/.test(entry.name) ? [full] : [];
    });

  it('has exactly one set_accessory literal in the client, the gate send in useSwonalState', () => {
    const hits = sourceFiles(clientSrc).flatMap((file) => {
      const count = (fs.readFileSync(file, 'utf8').match(/['"`]set_accessory['"`]/g) || []).length;
      return Array(count).fill(path.relative(clientSrc, file));
    });
    expect(hits).toEqual([path.join('hooks', 'useSwonalState.ts')]);

    const hook = fs.readFileSync(path.join(clientSrc, 'hooks', 'useSwonalState.ts'), 'utf8');
    expect(hook).toMatch(
      /createAccessorySync\(\{[^}]*send: \(accessory\) => sendWs\(\{ type: 'set_accessory', accessory \}\)/
    );
  });

  it('wires the hook into the sync controller where its rules need it', () => {
    const hook = fs.readFileSync(path.join(clientSrc, 'hooks', 'useSwonalState.ts'), 'utf8');
    const callBefore = (call: string, before: string, within: string) => {
      const start = hook.indexOf(within);
      expect(start, within).toBeGreaterThanOrEqual(0);
      const at = hook.indexOf(call, start);
      expect(at, `${call} after ${within}`).toBeGreaterThan(start);
      expect(at, `${call} before ${before}`).toBeLessThan(hook.indexOf(before, start));
    };
    callBefore('accessorySync.socketOpened();', 'ws.onmessage', 'ws.onopen = () => {');
    callBefore('accessorySync.telemetry(frame);', 'autoLogCallbackRef.current(', "if (msg.type === 'telemetry') {");
    callBefore('accessorySync.daemonStatus(connected);', 'setDaemonConnected(connected);', "msg.type === 'daemon_status'");
    callBefore('accessorySync.toggleRequested();', "sendWs({ type: 'toggle_weight' })", 'const toggleWeight = useCallback(');
    callBefore('accessorySync.engageRequested();', "sendWs({ type: enabled ? 'enable_weight'", 'const setWeightEnabled = useCallback(');
    expect(hook).toContain('now: () => performance.now()');
  });
});
