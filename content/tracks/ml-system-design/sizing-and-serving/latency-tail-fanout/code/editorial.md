## Approach: measure p, then compound it

Count the calls above the threshold to get `p`. A request that waits on `fanout` independent calls is fast only if all of them are fast, with probability `(1 - p) ** fanout`.

```
p = np.mean(latencies > threshold)
return 1 - (1 - p) ** fanout
```

## Check it on the example

Two of ten calls are slow, so p = 0.2. With 5 backends: 1 - 0.8^5 = 0.672.

## Details that are tested

`>` is strict: a call exactly at the threshold is not slow. The result never exceeds 1. Empty, non-1-D input or a fan-out below 1 raises `ValueError`.

## Common mistakes

Computing `p * fanout`, which can pass 1. Using `>=`. Using `fanout - 1` in the exponent.
