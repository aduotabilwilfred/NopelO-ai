## Approach: many query heads share a few key and value heads

In ordinary multi-head attention every query head has its own keys and values, so the cache for generation is large. Grouped-query attention keeps all the query heads but shares each set of keys and values between a group of them, shrinking the cache by the group size.

For one new token, query head `i` uses key and value head `j = i // (h // g)`:

```
group = h // g
for i in range(h):
    j = i // group
    s = K[j] @ Q[i] / np.sqrt(d)
    w = softmax(s)
    out[i] = w @ V[j]
```

## Check it on the example

Two query heads share one key and value head (`g = 1`). The query is all zeros, so the scores are equal and the weights are 0.5 each. The values are 2 and 4, so both heads output 3: [[3], [3]].

## The two extremes

With `g = h` every head has its own keys, which is ordinary multi-head attention. With `g = 1` all heads share one, which is multi-query attention. Grouped-query is the middle ground.

## Details that are tested

`Q` is `(h, d)`, `K` is `(g, T, d)`, `V` is `(g, T, d_v)`, and the result is `(h, d_v)`. Raise `ValueError` if `h` is not a multiple of `g` or the shapes do not fit. Use a stable softmax. Do not change the inputs.

## Common mistakes

Using `i % g` instead of `i // group`, which interleaves the groups. Forgetting to scale by `sqrt(d)`. Looping over key heads instead of query heads.
