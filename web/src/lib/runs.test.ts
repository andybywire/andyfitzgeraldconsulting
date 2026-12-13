/**
 * `heldInRuns`: which notes the Insights masonry holds back by default (issue #15).
 *
 * Run with `pnpm test`, from the root or from web/. Imports `./runs.ts` WITH its
 * extension, for the reason genres.test.ts gives.
 *
 * ── THE NOTATION ─────────────────────────────────────────────────────────────
 *
 * Every case is a row of cards, newest first, written as a string: `N` is a note, and
 * any other letter is something that ends a run (`A` article, `C` case study). The
 * result comes back as a string of the same length: `.` is shown and `H` is held. So
 *
 *     NNNNNA  ->  ....H.
 *
 * reads as "five notes then an article; the fifth note, the oldest of the run, is held".
 * The point is that a failure prints two rows you can compare by eye, rather than two
 * arrays of booleans.
 */
import assert from 'node:assert/strict'
import {describe, test} from 'node:test'
import {heldInRuns} from './runs.ts'

/* The threshold the Insights page uses today. The function takes it as an argument, so
   these tests do not change if the page's constant does. */
const KEEP = 4

function held(row: string, keep = KEEP): string {
  const cards = [...row]
  return heldInRuns(cards, (card) => card === 'N', keep)
    .map((isHeld) => (isHeld ? 'H' : '.'))
    .join('')
}

describe('heldInRuns', () => {
  test('holds nothing when no run is longer than keep', () => {
    /* The live Insights order on 2026-12-12, newest first: a run of exactly four, then
       runs of two and one. The cap does not trigger until the next note. */
    assert.equal(held('NNNNANNANCAANAAAA'), '.................')
  })

  test('leaves a run of exactly keep untouched', () => {
    assert.equal(held('NNNN'), '....')
    assert.equal(held('ANNNNA'), '......')
  })

  test('holds the oldest note of a run of keep + 1', () => {
    assert.equal(held('NNNNNA'), '....H.')
  })

  test('holds everything past the first keep of a long run', () => {
    assert.equal(held('NNNNNNNA'), '....HHH.')
  })

  /* Issue #15: anything that is not a note ends a run. At this level a case study and an
     article are the same thing, an item the predicate rejects. */
  test('starts counting again after anything that ends a run', () => {
    assert.equal(held('NNNNANNNN'), '.........')
    assert.equal(held('NNNNCNNNN'), '.........')
  })

  test('counts each run on its own', () => {
    assert.equal(held('NNNNNANNNNN'), '....H.....H')
  })

  test('handles runs at the very start and the very end of the list', () => {
    assert.equal(held('NNNNNNAA'), '....HH..')
    assert.equal(held('AANNNNNN'), '......HH')
  })

  test('returns one result per item, and nothing for an empty list', () => {
    assert.equal(held('ANANNNNNNA').length, 10)
    assert.deepEqual(
      heldInRuns([], () => true, KEEP),
      [],
    )
  })

  /* The page's constant is the only thing that changes the cap. These pin that it works
     the same at the values Andy might move it to. */
  test('follows keep, whatever it is set to', () => {
    assert.equal(held('NNNNNA', 3), '...HH.')
    assert.equal(held('NNNNNA', 5), '......')
    assert.equal(held('NNANA', 0), 'HH.H.')
  })

  test('throws on a keep that is negative or not a whole number', () => {
    assert.throws(() => held('NNN', -1), RangeError)
    assert.throws(() => held('NNN', 4.5), RangeError)
    assert.throws(() => held('NNN', Number.NaN), RangeError)
  })
})
