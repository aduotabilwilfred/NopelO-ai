Implement the checking step.

    verify_draft(p, q, draft, rng)

- `draft` holds gamma token ids, and token t was sampled from `q[t]`
- `q` has shape (gamma, V): the draft model's distributions
- `p` has shape (gamma + 1, V): the target model's distributions at the same positions, plus one more

Go through the draft in order. Accept token x with probability min(1, p[t][x] / q[t][x]). At the first rejection, sample one token from the normalised max(0, p[t] - q[t]) and stop. If all are accepted, sample one token from `p[gamma]`.

Return the accepted tokens followed by the sampled one, as a 1-D integer array.

## Constraints

- Use only `rng` for randomness.
- The first token returned must follow `p[0]` exactly, whatever `q` is.
- An empty draft returns one token from `p[0]`.
