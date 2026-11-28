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

describe('useSwonalState routes every set_accessory through the gate', () => {
  it('has exactly one raw set_accessory send, inside the gate', () => {
    const src = fs.readFileSync(
      path.resolve(__dirname, '../src/client/src/hooks/useSwonalState.ts'),
      'utf8'
    );
    expect(src.match(/type: 'set_accessory'/g)).toHaveLength(1);
    expect(src).toContain("createAccessoryGate(");
  });
});
