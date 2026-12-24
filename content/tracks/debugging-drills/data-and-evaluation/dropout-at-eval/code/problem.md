`dropout(x, p, training, seed)` implements inverted dropout.

- If `training` is false, or `p == 0`, return a copy of `x` unchanged.
- Otherwise draw `mask = rng.random(x.shape) >= p` with `rng = np.random.default_rng(seed)` and return `x * mask / (1 - p)`.
- `p` must satisfy `0 <= p < 1`; raise `ValueError` otherwise.

The code below ignores the `training` flag and forgets the rescaling. Fix it.
