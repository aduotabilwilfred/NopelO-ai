`make_batches(X, y, batch_size, seed)` shuffles the data with `np.random.default_rng(seed)` and returns a list of `(X_batch, y_batch)` pairs. The last batch may be smaller.

Every row of `X` must stay paired with its own label. Right now it does not. Fix it; keep using a single `rng.permutation(n)` so that the same seed gives the same order.
