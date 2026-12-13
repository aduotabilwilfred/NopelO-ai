## Approach: repeatedly turn scores into odds and draw one token

A bigram table says which token tends to follow which. To generate, start at a token, look at its row of scores, turn it into probabilities, draw the next token, and repeat from that token.

```
rng = np.random.default_rng(seed)
current = start
for i in range(n):
    z = W[current] / temperature
    p = np.exp(z - z.max())
    p = p / p.sum()
    current = int(rng.choice(len(p), p=p))
    out[i] = current
```

## One generator

Create the generator once, before the loop, and keep using it. Creating a fresh one with the same seed at every step would produce the same random number each time, and the sequence would not be varied.

## Check it on the example

`W = [[0, 9], [9, 0]]` strongly prefers switching: from token 0 the odds are about 0.0001 to 0.9999 for token 1, and vice versa. Starting at 0, the output is [1, 0, 1, 0]. The start token is not part of the output.

## Temperature

Dividing the scores by the temperature changes how decisive the draw is. A low value makes the favourite near-certain, and a high one makes the table nearly uniform.

## Details that are tested

`n = 0` returns an empty integer array. Raise `ValueError` if `W` is not square, if `start` is not a valid token, if `n < 0`, or if `temperature <= 0`. The same inputs always give the same output, so do not use the global random state.

## Common mistakes

Reseeding every step. Including the start token in the output. Skipping the max shift before the exponent.
