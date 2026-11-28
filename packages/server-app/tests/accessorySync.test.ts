import { beforeEach, describe, expect, it } from 'vitest';
import { AccessoryType } from '../src/client/src/types';
import { AccessorySync, createAccessorySync, ENGAGE_LATCH_MS } from '../src/client/src/utils/accessorySync';

// Drives the controller the way useSwonalState does: socketOpened on ws.onopen, telemetry at the top
// of each frame, daemonStatus per daemon_status message, engage/toggleRequested before an engage.
describe('accessory sync: when automatic attachment changes reach the motor', () => {
  let socketOpen: boolean;
  let clock: number;
  let sent: AccessoryType[];
  let sync: AccessorySync;
  const idle = (accessory: AccessoryType = 'BAR') => sync.telemetry({ weight_enabled: false, accessory });
  const loaded = (accessory: AccessoryType = 'BAR') => sync.telemetry({ weight_enabled: true, accessory });

  beforeEach(() => {
    socketOpen = true;
    clock = 1_000_000;
    sent = [];
    sync = createAccessorySync({ isSocketOpen: () => socketOpen, send: (a) => sent.push(a), now: () => clock });
    sync.socketOpened();
  });

  it('holds automatic changes until the first frame of a socket says resistance is off', () => {
    sync.apply('ROPE');
    expect(sent).toEqual([]);
    idle();
    expect(sent).toEqual(['ROPE']);
  });

  it('holds an automatic change while engaged and sends it on the first idle frame', () => {
    loaded();
    sync.apply('HANDLES');
    loaded();
    expect(sent).toEqual([]);
    idle();
    idle();
    expect(sent).toEqual(['HANDLES']);
  });

  it('sends an automatic change at once while idle, and a lifter pick at once while engaged', () => {
    idle();
    sync.apply('ROPE');
    loaded('ROPE');
    sync.sendNow('BAR');
    expect(sent).toEqual(['ROPE', 'BAR']);
  });

  it('holds automatic changes while the socket is not open', () => {
    idle();
    socketOpen = false;
    sync.apply('ROPE');
    expect(sent).toEqual([]);
    socketOpen = true;
    sync.socketOpened();
    idle();
    expect(sent).toEqual(['ROPE']);
  });

  describe("this client's own engage request", () => {
    it('stays engaged through idle frames already in flight until an engaged frame arrives', () => {
      idle();
      sync.engageRequested();
      idle();
      idle();
      sync.apply('HANDLES');
      idle();
      expect(sent).toEqual([]);
      loaded();
      idle();
      expect(sent).toEqual(['HANDLES']);
    });

    it('treats a toggle from idle as an engage, but not a toggle from engaged', () => {
      idle();
      sync.toggleRequested();
      idle();
      sync.apply('HANDLES');
      expect(sent).toEqual([]);

      loaded();
      sync.toggleRequested(); // a disengage: wait for the idle frame, then send
      idle();
      expect(sent).toEqual(['HANDLES']);
    });

    it('treats a toggle before any frame as an engage (fail closed)', () => {
      sync.toggleRequested();
      idle();
      sync.apply('HANDLES');
      expect(sent).toEqual([]);
    });

    it('gives up after the latch time when the engage never shows up (refused)', () => {
      idle();
      sync.engageRequested();
      sync.apply('HANDLES');
      clock += ENGAGE_LATCH_MS - 1;
      idle();
      expect(sent).toEqual([]);
      clock += 1;
      idle();
      expect(sent).toEqual(['HANDLES']);
    });

    it('is forgotten when the socket reopens; the new socket waits for its own first frame', () => {
      idle();
      sync.engageRequested();
      sync.socketOpened();
      sync.apply('ROPE');
      expect(sent).toEqual([]);
      idle();
      expect(sent).toEqual(['ROPE']);
    });
  });

  describe('daemon restart', () => {
    it('re-sends the attachment the daemon had when it comes back on its boot attachment', () => {
      sync.daemonStatus(true);
      idle('ROPE');
      sync.daemonStatus(false);
      idle('ROPE');
      sync.daemonStatus(true);
      expect(sent).toEqual([]);
      idle('HANDLES');
      expect(sent).toEqual(['ROPE']);
      idle('HANDLES');
      expect(sent).toEqual(['ROPE']);
    });

    it('decides on the first fresh frame, so it holds the restore if that frame is engaged', () => {
      idle('BAR');
      sync.daemonStatus(false);
      sync.daemonStatus(true);
      loaded('HANDLES');
      expect(sent).toEqual([]);
      idle('HANDLES');
      expect(sent).toEqual(['BAR']);
    });

    it('restores what this client sent while the daemon was down, not the older reading', () => {
      idle('ROPE');
      sync.daemonStatus(false);
      sync.apply('BAR'); // the server cannot forward this and drops it
      expect(sent).toEqual(['BAR']);
      idle('BAR'); // the server's synthetic frame
      sync.daemonStatus(true);
      idle('HANDLES');
      expect(sent).toEqual(['BAR', 'BAR']);
    });

    it("restores a lifter's pick made while the daemon was down", () => {
      idle('ROPE');
      sync.daemonStatus(false);
      sync.sendNow('BAR');
      sync.daemonStatus(true);
      idle('HANDLES');
      expect(sent).toEqual(['BAR', 'BAR']);
    });

    it('lets a change still waiting win over the restore', () => {
      idle('ROPE');
      loaded('ROPE');
      sync.daemonStatus(false);
      sync.apply('BAR');
      sync.daemonStatus(true);
      loaded('HANDLES');
      idle('HANDLES');
      expect(sent).toEqual(['BAR']);
    });

    it('leaves a daemon alone that kept running (a link blip) or that another client already set', () => {
      idle('ROPE');
      sync.daemonStatus(false);
      sync.daemonStatus(true);
      idle('BAR'); // not the boot attachment: the daemon did not reboot, or someone picked BAR
      expect(sent).toEqual([]);
    });

    it('does nothing when the daemon comes back on the attachment it had', () => {
      idle('HANDLES');
      sync.daemonStatus(false);
      sync.daemonStatus(true);
      idle('HANDLES');
      expect(sent).toEqual([]);
    });

    it('treats the first daemon_status of a new socket as a snapshot, not a restart', () => {
      idle('ROPE');
      sync.daemonStatus(false);
      sync.socketOpened(); // browser reconnect: the old socket's outage no longer counts
      sync.daemonStatus(true);
      idle('HANDLES');
      expect(sent).toEqual([]);
    });

    it('does not carry an attachment from an earlier socket into a restore on a new one', () => {
      idle('ROPE');
      sync.socketOpened();
      sync.daemonStatus(false); // the daemon is down when this socket connects
      sync.daemonStatus(true);
      idle('HANDLES');
      expect(sent).toEqual([]);
    });
  });
});
