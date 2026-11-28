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

    it('treats a quick second toggle after a disengage as an engage', () => {
      loaded();
      sync.toggleRequested(); // disengage
      sync.toggleRequested(); // tapped again before the idle frame arrived: an engage
      idle();
      sync.apply('ROPE');
      idle();
      expect(sent).toEqual([]);
      loaded();
      idle();
      expect(sent).toEqual(['ROPE']);
    });

    it('does not latch a single disengage toggle', () => {
      loaded();
      sync.toggleRequested();
      idle();
      sync.apply('ROPE');
      expect(sent).toEqual(['ROPE']);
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

    it('leaves a daemon alone that another client already set while this one could not see it', () => {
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

    it('re-sends a change that never landed when the daemon kept running (a link blip)', () => {
      idle('ROPE');
      sync.daemonStatus(false);
      sync.apply('BAR'); // the server drops it and echoes a synthetic BAR frame
      idle('BAR');
      sync.daemonStatus(true);
      idle('ROPE'); // the daemon never restarted and is still on what it reported before
      expect(sent).toEqual(['BAR', 'BAR']);
    });

    it('restores a change sent into a link the server had not yet noticed was dead', () => {
      idle('ROPE');
      sync.apply('BAR'); // daemon_status is still true; the send goes nowhere, no frame reports it
      expect(sent).toEqual(['BAR']);
      sync.daemonStatus(false);
      sync.daemonStatus(true);
      idle('HANDLES');
      expect(sent).toEqual(['BAR', 'BAR']);
    });

    it('does not let a stale frame repeating the old value overwrite a send not yet reported', () => {
      idle('ROPE');
      sync.apply('BAR');
      idle('ROPE'); // already in flight when BAR was sent
      sync.daemonStatus(false);
      sync.daemonStatus(true);
      idle('HANDLES');
      expect(sent).toEqual(['BAR', 'BAR']);
    });

    it('adopts a change another client made, and restores that one after a reboot', () => {
      sync.apply('ROPE');
      idle('ROPE');
      idle('BAR'); // another client picked BAR
      sync.daemonStatus(false);
      sync.daemonStatus(true);
      idle('HANDLES');
      expect(sent).toEqual(['ROPE', 'BAR']);
    });

    it('restores on a socket opened during the outage, from the server snapshot frame', () => {
      idle('BAR');
      sync.daemonStatus(false);
      sync.socketOpened(); // the phone locked and its socket closed
      sync.daemonStatus(false); // the new socket's snapshot: still down
      idle('BAR'); // the server's last frame; synthetic while the daemon is down
      sync.daemonStatus(true);
      idle('HANDLES');
      expect(sent).toEqual(['BAR']);
    });

    it("takes another client's pick made during the outage, so every restoring client agrees", () => {
      const other: AccessoryType[] = [];
      const b = createAccessorySync({ isSocketOpen: () => true, send: (a) => other.push(a), now: () => clock });
      b.socketOpened();
      for (const c of [sync, b]) c.telemetry({ weight_enabled: false, accessory: 'ROPE' });
      for (const c of [sync, b]) c.daemonStatus(false);
      b.sendNow('BAR'); // the server drops it and broadcasts a synthetic BAR frame to everyone
      for (const c of [sync, b]) c.telemetry({ weight_enabled: false, accessory: 'BAR' });
      for (const c of [sync, b]) c.daemonStatus(true);
      for (const c of [sync, b]) c.telemetry({ weight_enabled: false, accessory: 'HANDLES' });
      expect(sent).toEqual(['BAR']);
      expect(other).toEqual(['BAR', 'BAR']);
    });

    it('re-sends a change made on a socket opened during a link blip when the daemon kept running', () => {
      idle('ROPE');
      sync.daemonStatus(false);
      sync.socketOpened();
      sync.daemonStatus(false);
      idle('ROPE'); // the server's snapshot: what the daemon last reported
      sync.apply('BAR');
      idle('BAR'); // synthetic
      sync.daemonStatus(true);
      idle('ROPE'); // the daemon never restarted
      expect(sent).toEqual(['BAR', 'BAR']);
    });

    it('does not restore an outage it did not see end on the same socket', () => {
      idle('BAR');
      sync.daemonStatus(false);
      sync.socketOpened(); // reconnects after the daemon is back: when it came back is unknown
      sync.daemonStatus(true);
      idle('HANDLES'); // a reboot, or a lifter who picked HANDLES since: cannot tell
      expect(sent).toEqual([]);
    });

    it('does not act on an outage seen on an earlier socket, however much later', () => {
      idle('ROPE');
      sync.daemonStatus(false);
      sync.socketOpened(); // twenty minutes later
      sync.daemonStatus(true);
      loaded('BAR');
      idle('HANDLES');
      expect(sent).toEqual([]);
    });

    it("never restores on the Kiosk's embedded server, which only sends daemon_status on connect", () => {
      sync.daemonStatus(false); // snapshot: this socket opened while the Kiosk's daemon was down
      idle('BAR');
      idle('BAR'); // the daemon is back; the Kiosk sends no daemon_status, only frames
      sync.apply('ROPE');
      idle('ROPE');
      sync.socketOpened(); // hours later the phone's Wi-Fi blips
      sync.daemonStatus(true);
      idle('HANDLES');
      expect(sent).toEqual(['ROPE']);
    });

    it('never restores without an outage seen, e.g. a fresh socket whose first status is connected', () => {
      idle('ROPE');
      sync.socketOpened();
      sync.daemonStatus(true);
      idle('HANDLES');
      expect(sent).toEqual([]);
    });
  });
});
