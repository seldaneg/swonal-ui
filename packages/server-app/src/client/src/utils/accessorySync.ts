import { AccessoryType, TelemetryFrame } from '../types';
import { createAccessoryGate } from './accessoryGate';

/** The attachment the daemon boots on (`active_accessory` in motor_bridge.py's __init__). */
export const DAEMON_BOOT_ACCESSORY: AccessoryType = 'HANDLES';

/**
 * How long this client's own engage request counts as engaged while telemetry still says idle.
 * Idle frames already in flight (and those the daemon emits while the enable is under way) keep
 * arriving after the request, so the request has to outlive them; a refused engage only delays
 * an automatic change by this long.
 */
export const ENGAGE_LATCH_MS = 3000;

export interface AccessorySyncOptions {
  /** True while the browser socket is OPEN (sends on a closed socket are dropped). */
  isSocketOpen(): boolean;
  /** Send a set_accessory message on the socket. */
  send(accessory: AccessoryType): void;
  /** A monotonic clock in ms (performance.now), so a wall-clock correction cannot bend the latch. */
  now(): number;
}

/**
 * The web client's attachment rules (DECISIONS.md §7), kept out of the React hook so they can be
 * tested. It wraps the accessory gate and decides, from socket and telemetry events, when an
 * automatic change may reach the motor and when to restore the attachment after a daemon outage.
 *
 * It only ever acts on what the current socket has shown it. A restore needs the daemon to be seen
 * going away and coming back on the same socket, so its first frame back is fresh; a client that
 * was disconnected for part of the outage cannot tell a rebooted daemon from one another client has
 * set since, and leaves it alone. The Kiosk's embedded server only sends daemon_status when a
 * socket opens, so web clients there never restore (the Kiosk restores the motor itself).
 *
 * The hook calls `socketOpened` from `ws.onopen`, `telemetry` at the top of every telemetry frame
 * (before the engage/disengage edge checks and the auto-log), `daemonStatus` for every
 * `daemon_status` message, and `engageRequested` / `toggleRequested` before it sends an engage
 * or a toggle.
 */
export interface AccessorySync {
  /** A change waiting for resistance to be off, or null. */
  readonly pending: AccessoryType | null;
  /** The lifter picked `accessory`: send it now and drop any change still waiting. */
  sendNow(accessory: AccessoryType): void;
  /** An automatic change: send it now if resistance is known to be off, otherwise hold it. */
  apply(accessory: AccessoryType): void;
  /** A new socket opened: the motor's engage state is unknown until its first frame. */
  socketOpened(): void;
  /** This client is about to send enable_weight. */
  engageRequested(): void;
  /** This client is about to send toggle_weight. */
  toggleRequested(): void;
  telemetry(frame: Pick<TelemetryFrame, 'weight_enabled' | 'accessory'>): void;
  daemonStatus(connected: boolean): void;
}

export function createAccessorySync(opts: AccessorySyncOptions): AccessorySync {
  // All state is per socket (reset in socketOpened).
  // Engage state from the last frame; null until the socket's first one (hold while unknown).
  // While engageLatchUntil is non-zero, this client's engage request counts as engaged.
  let engaged: boolean | null = null;
  let engageLatchUntil = 0;
  // When this client last sent a toggle that no frame has answered yet (0 = none), so a quick second
  // toggle, which may be an engage, is latched even though the last frame still says engaged.
  let lastToggleAt = 0;
  // The attachment the motor should be on: the newest of what this client sent (even into a dead
  // link, which the server drops or which never arrives) and a change the daemon reported.
  let wanted: AccessoryType | null = null;
  // What the daemon last reported while known to be connected (synthetic frames from the server
  // while it is down do not count), or, on a socket opened during an outage, the server's snapshot.
  let lastReported: AccessoryType | null = null;
  // The accessory in the previous frame on this socket, real or synthetic.
  let prevFrameAccessory: AccessoryType | null = null;
  // daemon_status false seen and no true since; then, true seen and its first frame not yet.
  let daemonDown = false;
  let awaitingReturnFrame = false;

  const latchActive = () => engageLatchUntil !== 0 && opts.now() < engageLatchUntil;
  const holding = () => engaged !== false || latchActive();

  const gate = createAccessoryGate(
    () => opts.isSocketOpen() && !holding(),
    (accessory) => {
      wanted = accessory;
      opts.send(accessory);
    }
  );

  const latchEngage = () => {
    engageLatchUntil = opts.now() + ENGAGE_LATCH_MS;
  };

  return {
    get pending() {
      return gate.pending;
    },
    sendNow(accessory) {
      gate.sendNow(accessory);
    },
    apply(accessory) {
      gate.apply(accessory);
    },
    socketOpened() {
      engaged = null;
      engageLatchUntil = 0;
      lastToggleAt = 0;
      wanted = null;
      lastReported = null;
      prevFrameAccessory = null;
      daemonDown = false;
      awaitingReturnFrame = false;
    },
    engageRequested() {
      latchEngage();
    },
    toggleRequested() {
      const now = opts.now();
      const unansweredToggle = lastToggleAt !== 0 && now - lastToggleAt < ENGAGE_LATCH_MS;
      if (engaged !== true || unansweredToggle) latchEngage();
      lastToggleAt = now;
    },
    telemetry(frame) {
      if (frame.weight_enabled || (engageLatchUntil !== 0 && !latchActive())) engageLatchUntil = 0;
      if (engaged !== null && frame.weight_enabled !== engaged) lastToggleAt = 0;
      engaged = frame.weight_enabled;

      if (!daemonDown) {
        if (awaitingReturnFrame) {
          awaitingReturnFrame = false;
          // First frame after the daemon came back. Re-send what the motor should be on if the
          // daemon rebooted onto its boot attachment, or is still on what it reported before the
          // outage (so a change sent meanwhile never landed). A daemon reporting anything else was
          // set by another client and is left alone. A change still waiting wins: it goes out on an
          // idle frame below. The restore goes through the gate, so it never lands while engaged.
          const rebooted = frame.accessory === DAEMON_BOOT_ACCESSORY;
          const unmoved = frame.accessory === lastReported;
          if (
            gate.pending === null &&
            wanted !== null &&
            wanted !== frame.accessory &&
            (rebooted || unmoved)
          ) {
            gate.apply(wanted);
          } else if (!rebooted && !unmoved) {
            wanted = frame.accessory;
          }
        } else if (frame.accessory !== lastReported) {
          // The daemon moved: someone (this client or another) set it. A stale frame repeating the
          // last value does not overwrite a send that has not shown up yet.
          wanted = frame.accessory;
        }
        lastReported = frame.accessory;
      } else {
        // While the daemon is down the server answers every client's set_accessory with a
        // synthetic frame, so a change in these frames is the newest pick on any client: take it,
        // so every client that restores re-sends the same value. On a socket opened during the
        // outage, the first frame is the server's snapshot of what the daemon last reported (or
        // was told since): it seeds both.
        if (frame.accessory !== prevFrameAccessory) wanted = frame.accessory;
        if (lastReported === null) lastReported = frame.accessory;
      }
      prevFrameAccessory = frame.accessory;
      // Resistance is off: send a change held back while engaged. The hook calls this before the
      // disengage edge's auto-log, so a held value never goes out after the next step's change.
      gate.flush();
    },
    daemonStatus(connected) {
      if (!connected) {
        daemonDown = true;
        awaitingReturnFrame = false;
      } else if (daemonDown) {
        daemonDown = false;
        awaitingReturnFrame = true;
      }
    },
  };
}
