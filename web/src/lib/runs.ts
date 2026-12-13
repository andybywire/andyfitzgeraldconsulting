/**
 * Runs: which items to hold back so that no more than `keep` of a kind appear in a row.
 *
 * Written for the Insights masonry, where a burst of short notes would otherwise push the
 * less frequent, more evergreen long-form pieces below the fold (issue #15). The page
 * hands over its cards in date order, newest first, and marks every card this returns
 * `true` for. The shared reveal in scripts/card-index.ts holds marked cards back until
 * "Show all", and a filter lifts the hold entirely.
 *
 * ── IT KNOWS NOTHING ABOUT NOTES, DATES OR THE NUMBER FOUR ───────────────────
 *
 * All three arrive as arguments: what belongs to a run is the `inRun` predicate, which
 * end is "most recent" is the order of `items`, and the threshold is `keep`. That is
 * deliberate rather than generality for its own sake. The threshold is a page decision
 * (a named constant in insights/index.astro), so it must not be restated here, and a
 * function that took Insights cards would have to change whenever the card shape did.
 *
 * ── THE FIRST `keep` OF EACH RUN, IN THE ORDER GIVEN ─────────────────────────
 *
 * "The four most recent notes" is "the first four" only because the page passes newest
 * first. If the order ever reversed, this would quietly keep the four OLDEST of each run,
 * so the order is the caller's contract, and the page's comment says so beside the call.
 *
 * Any item for which `inRun` is false ends a run, and the count starts again from zero at
 * the next item that is in one. Runs are counted over the WHOLE list, never over what
 * happens to be revealed, so where a card sits relative to the 24-card step cannot change
 * whether it is held.
 *
 * ── WHY BUILD TIME, AND WHY A FLAG ───────────────────────────────────────────
 *
 * Which card is fifth in a run is a fact about the date-ordered corpus, which the build
 * already has in full. Working it out in the browser would mean the pre-paint CSS could
 * not know which cards to hide, so the first paint would show every note and then
 * collapse. Computed here, it becomes an attribute the CSS can read before any script
 * runs.
 */
export function heldInRuns<T>(
  items: readonly T[],
  inRun: (item: T) => boolean,
  keep: number,
): boolean[] {
  /*
   * LOUD RATHER THAN QUIET. A negative or fractional `keep` is a typo in a constant, and
   * the quiet readings are both wrong: a negative would hold every note, and 4.5 would
   * behave as 4 by accident of `>`. Zero is allowed and means "hold every member of every
   * run", which "Show all" and any filter still undo.
   */
  if (!Number.isInteger(keep) || keep < 0) {
    throw new RangeError(`[runs] keep must be a whole number of 0 or more, got ${keep}`)
  }

  let runLength = 0
  return items.map((item) => {
    if (!inRun(item)) {
      runLength = 0
      return false
    }
    runLength += 1
    return runLength > keep
  })
}
