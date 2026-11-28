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
  now(): number;
}

/**
 * The web client's attachment rules (DECISIONS.md §7), kept out of the React hook so they can be
 * tested. It wraps the accessory gate and decides, from socket and telemetry events, when an
 * automatic change may reach the motor and when to restore the attachment after a daemon restart.
 *
 * The hook calls `socketOpened` from `ws.onopen`, `telemetry` at the top of every telemetry frame
 * (before the engage/disengage edge checks and the auto-log), `daemonStatus` for every
 * `daemon_status` message, and `engageRequested` / `toggleRequested` before it sends an engage.
 */
export interface AccessorySync {
  /** A change waiting for resistance to be off, or null. */
  readonly pending: AccessoryType | null;
  /** The lifter picked `accessory`: send it now and drop any change still waiting. */
  sendNow(accessory: AccessoryType): void;
  /** An automatic change: send it now if resistance is known to be off, otherwise hold it. */
  apply(accessory: AccessoryType): void;
  /** A new socket opened: nothing is known about the motor until its first frame. */
  socketOpened(): void;
  /** This client is about to send enable_weight. */
  engageRequested(): void;
  /** This client is about to send toggle_weight (an engage unless it is known to be engaged). */
  toggleRequested(): void;
  telemetry(frame: Pick<TelemetryFrame, 'weight_enabled' | 'accessory'>): void;
  daemonStatus(connected: boolean): void;
}

export function createAccessorySync(opts: AccessorySyncOptions): AccessorySync {
  // Engage state from the last frame on this socket; null until the first one (hold while unknown).
  let engaged: boolean | null = null;
  // While non-zero, this client's own engage request is in flight and counts as engaged.
  let engageLatchUntil = 0;
  // daemon_status false was seen on this socket and no true since.
  let daemonDown = false;
  // daemon_status went false then true on this socket: check the next frame for a rebooted daemon.
  let restoreArmed = false;
  // What the motor should be on if the daemon comes back on its boot attachment: what it last
  // reported while connected, or what this client sent while it was down (the server drops those).
  let restoreTo: AccessoryType | null = null;

  const holding = () =>
    engaged !== false || (engageLatchUntil !== 0 && opts.now() < engageLatchUntil);

  const gate = createAccessoryGate(
    () => opts.isSocketOpen() && !holding(),
    (accessory) => {
      if (daemonDown) restoreTo = accessory;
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
      // Daemon transitions seen on an earlier socket say nothing about this one: the first
      // daemon_status on a socket is a snapshot. The Kiosk's embedded server only ever sends that
      // snapshot (and restores the attachment itself), so the web never restores there.
      engaged = null;
      engageLatchUntil = 0;
      daemonDown = false;
      restoreArmed = false;
      restoreTo = null;
    },
    engageRequested() {
      latchEngage();
    },
    toggleRequested() {
      if (engaged !== true) latchEngage();
    },
    telemetry(frame) {
      if (frame.weight_enabled || (engageLatchUntil !== 0 && opts.now() >= engageLatchUntil)) {
        engageLatchUntil = 0;
      }
      engaged = frame.weight_enabled;
      if (!daemonDown) {
        if (restoreArmed) {
          restoreArmed = false;
          // First frame from the reconnected daemon. Only a daemon that rebooted onto its boot
          // attachment is told the previous one again; one that kept running (a link blip) or that
          // another client already set reports something else and is left alone. A newer change
          // still waiting wins over the restore, and goes out on an idle frame below.
          if (
            gate.pending === null &&
            restoreTo !== null &&
            restoreTo !== frame.accessory &&
            frame.accessory === DAEMON_BOOT_ACCESSORY
          ) {
            gate.apply(restoreTo);
          }
        }
        restoreTo = frame.accessory;
      }
      // Resistance is off: send a change held back while engaged. The hook calls this before the
      // disengage edge's auto-log, so a held value never goes out after the next step's change.
      gate.flush();
    },
    daemonStatus(connected) {
      if (!connected) {
        daemonDown = true;
        restoreArmed = false;
      } else if (daemonDown) {
        daemonDown = false;
        restoreArmed = true;
      }
    },
  };
}
