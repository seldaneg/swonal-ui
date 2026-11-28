package com.swonal.kiosk.net

/**
 * State that makes "never change the motor while it's engaged" and "remember the set the lifter actually
 * did" safe:
 *
 * 1. **Held settings**: a weight, mode and/or attachment that became due while the weight was engaged (next
 *    routine step, profile switch, Work-In rotation). Applied once telemetry shows the weight off, and only
 *    forgotten once the motor accepted it, so a lagging second telemetry source or a missed release edge
 *    can't drop it. The attachment is held too: on the BAR it drives the bar-tilt safety cutout, so it must
 *    never change mid-lift. Checking and dispatching held settings happen under one lock, so a lifter's own
 *    pick in between can't be overwritten by a stale held value.
 * 2. **The set's context**: whoever was active, and which exercise / rep goal was on screen, when the
 *    weight was engaged. The set belongs to them even if someone switches profile, or the exercise or
 *    step changes (the app switches before it disengages), before the weight is released.
 * 3. **The finished set**: weight, mode, attachment and reps captured the moment the weight is released,
 *    before any held settings load, so logging it later (Complete Set) records what was really lifted.
 *    A new engagement starts a new set and expires it.
 * 4. **A consumed engagement**: a set logged mid-lift (Complete Set with the weight on) ends that set. Reps
 *    done before release are still on the *old* weight while the screen already shows the next step, so they
 *    are neither remembered nor logged as the next step.
 *
 * Pure and thread-safe so it can be unit-tested without Android.
 */
class HeldWeightTracker {

    data class Held(
        val weightLb: Double?,
        val mode: String?,
        val modifierPct: Int?,
        val accessory: String?,
        /** Exercise these settings are for, and whether the accessory is the lifter's remembered one. */
        val exerciseId: String? = null,
        val rememberedAccessory: Boolean = false
    ) {
        val hasMotorSettings: Boolean get() = weightLb != null || mode != null
    }

    data class FinishedSet(
        val lifterId: String?,
        val exerciseId: String,
        val weightLb: Double,
        val mode: String,
        val modifierPct: Int,
        val accessory: String,
        val reps: Int,
        val routineTargetReps: Int?,
        /** The app (not the lifter) turned the weight off: leaving Swonal, switching exercise mid-lift, watchdog. */
        val appReleased: Boolean = false
    )

    /** Who and what the current set is, captured when the weight was engaged. */
    data class SetContext(val lifterId: String?, val exerciseId: String?, val routineTargetReps: Int?)

    private val lock = Any()
    private var held: Held? = null
    private var context: SetContext? = null
    private var finished: FinishedSet? = null
    private var finishedCutout: Boolean? = null
    private var appRelease = false
    private var consumed = false

    val currentHeld: Held? get() = synchronized(lock) { held }

    /** Holds [settings] until the weight is released (replacing any earlier held settings). */
    fun hold(settings: Held) = synchronized(lock) { held = settings }

    /** Forgets the held settings (newer ones were applied). */
    fun clear() = synchronized(lock) { held = null }

    /** The lifter changed weight / mode themselves (keypad, +/-): drop the held weight, keep a held attachment. */
    fun clearHeldWeight() = synchronized(lock) {
        val cur = held ?: return@synchronized
        held = if (cur.accessory == null) null else cur.copy(weightLb = null, mode = null, modifierPct = null)
    }

    /** The lifter picked an attachment themselves: drop a held attachment, keep a held weight. */
    fun clearHeldAccessory() = synchronized(lock) {
        val cur = held ?: return@synchronized
        if (cur.accessory == null) return@synchronized
        held = if (!cur.hasMotorSettings) null else cur.copy(accessory = null)
    }

    /** The held settings to apply now, or null while the weight is engaged (or nothing is held). */
    fun heldToApply(weightEnabled: Boolean): Held? = synchronized(lock) { if (weightEnabled) null else held }

    /**
     * Dispatches [expected] only if it is still the held value, under the same lock that a lifter's own pick
     * uses, so a pick in between is never overwritten. [dispatch] returns what is still pending (null when
     * everything reached the motor); that replaces the held value.
     */
    fun dispatchIfStillHeld(expected: Held, dispatch: (Held) -> Held?) {
        synchronized(lock) {
            if (held !== expected) return
            held = dispatch(expected)
        }
    }

    /** Forgets [applied] if it is still the held settings (newer ones held meanwhile are kept). */
    fun confirmApplied(applied: Held) = synchronized(lock) {
        if (held === applied) held = null
    }

    /**
     * Weight just engaged: a new set starts. It belongs to this lifter, exercise and rep goal, whatever is
     * active later. The previous unlogged finished set expires.
     */
    fun onEngaged(activeUserId: String?, exerciseId: String? = null, routineTargetReps: Int? = null) = synchronized(lock) {
        appRelease = false
        consumed = false
        finished = null
        finishedCutout = null
        if (activeUserId != null || exerciseId != null) {
            context = SetContext(activeUserId, exerciseId, routineTargetReps)
        }
    }

    /** A set was logged while the weight stays on: the rest of this engagement isn't a set of anything. */
    fun onLoggedWhileEngaged() = synchronized(lock) {
        context = null
        finished = null
        finishedCutout = null
        consumed = true
    }

    /** True when the current engagement's set was already logged mid-lift (see [onLoggedWhileEngaged]). */
    val engagementConsumed: Boolean get() = synchronized(lock) { consumed }

    /** Who and what the current set is, or null if the engage wasn't seen. */
    val currentContext: SetContext? get() = synchronized(lock) { context }

    /** Lifter to log the next set for: whoever engaged the weight, else the active lifter. */
    fun lifterForSet(activeUserId: String?): String? = synchronized(lock) { context?.lifterId ?: activeUserId }

    /** The weight was released with reps: remember exactly what was lifted (replaces an earlier release). */
    fun onReleased(set: FinishedSet) = synchronized(lock) {
        finished = set
        finishedCutout = null
    }

    /** The finished set for [exerciseId], if the last release was on that exercise. */
    fun finishedSetFor(exerciseId: String): FinishedSet? = synchronized(lock) { finished?.takeIf { it.exerciseId == exerciseId } }

    /** The finished set, whatever exercise it was on. */
    val currentFinishedSet: FinishedSet? get() = synchronized(lock) { finished }

    /** Records whether [set] ended on a safety cutout / app release, decided once right after release. */
    fun recordCutout(set: FinishedSet, cutout: Boolean) = synchronized(lock) {
        if (finished === set) finishedCutout = cutout
    }

    /** The cutout decision recorded for [set], or null if not decided yet (or [set] is no longer current). */
    fun cutoutFor(set: FinishedSet): Boolean? = synchronized(lock) { if (finished === set) finishedCutout else null }

    /** Exercise or routine step changed: an unlogged finished set no longer applies. */
    fun forgetFinishedSet() = synchronized(lock) {
        finished = null
        finishedCutout = null
    }

    /** The app is about to turn the weight off itself (not the lifter's release). */
    fun markAppRelease() = synchronized(lock) { appRelease = true }

    /** Whether the release being handled now was the app's doing; resets the flag. */
    fun takeAppRelease(): Boolean = synchronized(lock) { appRelease.also { appRelease = false } }

    /** A set was logged: the next set starts fresh. */
    fun onSetLogged() = synchronized(lock) {
        context = null
        finished = null
        finishedCutout = null
    }
}
