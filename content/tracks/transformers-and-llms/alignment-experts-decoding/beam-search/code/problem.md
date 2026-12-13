Implement `beam_search(logp, start, steps, beam_width)`. `logp` is a `(V, V)` table: `logp[a, b]` is the log-probability that token `b` follows token `a`.

Start with the single sequence `[start]` (score 0). Repeat `steps` times:

1. Extend every beam by every token `0 .. V-1` (beams in their current order, tokens ascending); the new score is the old score plus `logp[last_token, new_token]`.
2. Sort all candidates by score, highest first (a stable sort, so ties keep their order), and keep the best `beam_width`.

Return the best sequence, including the start token, as an integer array of length `steps + 1`.

## Constraints

- Raise `ValueError` if `logp` is not square, if `start` is not a valid token, or if `steps` or `beam_width` is not a positive integer.
