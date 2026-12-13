## Approach: keep several partial sentences alive at once

Greedy decoding picks the single best next token each time, and can paint itself into a corner. Beam search keeps the best `beam_width` partial sequences and extends all of them, so a slightly worse first choice can still win if it leads somewhere better.

```
beams = [(0.0, [start])]
for _ in range(steps):
    candidates = []
    for score, seq in beams:
        for tok in range(V):
            candidates.append((score + logp[seq[-1], tok], seq + [tok]))
    candidates.sort(key=lambda c: -c[0])
    beams = candidates[:beam_width]
return beams[0][1]
```

## Scores are log-probabilities

A sequence's probability is the product of its steps, and the log of a product is the sum of logs. Adding log-probabilities is the same ranking, and it avoids numbers shrinking towards zero.

## Order matters for ties

Extend the beams in their current order and the tokens in ascending order, then use a stable sort (Python's `sort` is stable). Equal scores then keep their original order, which makes the answer exactly repeatable.

## Details that are tested

The result has `steps + 1` entries, starting with the start token. Raise `ValueError` if `logp` is not square, if `start` is not a valid token, or if `steps` or `beam_width` is not a positive integer.

## The special case

With `beam_width = 1` this is greedy decoding. A larger width costs more but finds higher-probability sequences.

## Common mistakes

Sorting ascending. Multiplying probabilities. Keeping all candidates instead of cutting to `beam_width`.
