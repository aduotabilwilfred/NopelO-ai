## Approach: remember the keys and values you already computed

When a model generates one token at a time, the keys and values of earlier tokens never change. A cache stores them, so each new step only computes the newest token's key and value, instead of redoing the whole sentence.

```
K = np.vstack([cache_k, k_new[None, :]])
V = np.vstack([cache_v, v_new[None, :]])
scores = K @ q / np.sqrt(d)
w = softmax(scores)
return w @ V, K, V
```

The new row goes last, and the query attends over all of the keys, itself included.

## Check it on the example

One cached token with key 1 and value 2, and a new token with key 1 and value 4. The query is 0, so both scores are equal and the weights are 0.5. The output is `0.5 * 2 + 0.5 * 4 = 3`, and both caches now have 2 rows.

## An empty cache

At the very first step `t = 0`, so the caches have no rows. Stacking onto an empty `(0, d)` array works and gives a single row.

## Why it matters

Without a cache, generating `n` tokens costs time that grows with the square of `n` for the keys and values alone. With it, each step only adds one row. The price is memory, which is why smaller caches, like grouped-query attention, are valuable.

## Details that are tested

Raise `ValueError` if the shapes do not fit or if `q`, `k_new` or `v_new` contain `nan` or `inf`. Use a stable softmax. Return new arrays and leave the inputs unchanged.

## Common mistakes

Putting the new row first. Updating the caller's cache in place. Forgetting the new token attends to itself.
