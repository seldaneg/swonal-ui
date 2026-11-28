import { AccessoryType } from '../types';

/**
 * Decides when an attachment change reaches the motor (the web twin of the Kiosk's
 * MotorAccessoryGate in packages/android-kiosk/.../net/MotorAccessoryGate.kt).
 *
 * The daemon only runs the bar-tilt cutout while its accessory is BAR, so an automatic change
 * (next routine step, a newly selected exercise, ...) must not land while resistance is engaged.
 * `apply` holds such a change until `canSendNow()` is true again, and `flush` sends it then.
 * An explicit pick by the lifter (`sendNow`) goes out at once and replaces anything held back.
 * JavaScript runs all of this on one thread, so unlike the Kotlin gate no lock is needed.
 */
export interface AccessoryGate {
  /** A change waiting for `canSendNow`, or null. */
  readonly pending: AccessoryType | null;
  /** The attachment the motor should end up on: the last one sent or held back. */
  readonly target: AccessoryType | null;
  /** The lifter picked `accessory`: send it now and drop any change still waiting. */
  sendNow(accessory: AccessoryType): void;
  /** Send `accessory` now if allowed, otherwise hold it until `flush` can. */
  apply(accessory: AccessoryType): void;
  /** Send the held-back change, if there is one and it is allowed now. */
  flush(): void;
}

export function createAccessoryGate(
  canSendNow: () => boolean,
  send: (accessory: AccessoryType) => void
): AccessoryGate {
  let pending: AccessoryType | null = null;
  let target: AccessoryType | null = null;
  return {
    get pending() {
      return pending;
    },
    get target() {
      return target;
    },
    sendNow(accessory) {
      pending = null;
      target = accessory;
      send(accessory);
    },
    apply(accessory) {
      target = accessory;
      if (!canSendNow()) {
        pending = accessory;
        return;
      }
      pending = null;
      send(accessory);
    },
    flush() {
      if (pending === null || !canSendNow()) return;
      const accessory = pending;
      pending = null;
      send(accessory);
    },
  };
}
