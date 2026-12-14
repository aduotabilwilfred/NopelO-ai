## Approach: a fixed hash, a modulo, and a count

FNV-1a is a tiny, stable hash: start from an offset, then for each byte xor it in and multiply by a prime, keeping 32 bits.

```
h = 2166136261
for b in token.encode("utf-8"):
    h = ((h ^ b) * 16777619) & 0xFFFFFFFF
out[h % n_buckets] += 1
```

## Check it on the example

`fnv1a("a")` is 3826002220. Modulo 4 that is 0, so the single token lands in bucket 0.

## Details that are tested

Counts accumulate (`+= 1`), so a collision gives 2. Hashing is over UTF-8 bytes, so non-ASCII text works. The result does not depend on token order. `n_buckets < 1` raises `ValueError`.

## Common mistakes

Using Python's `hash()`, which differs between runs. Writing `= 1` so collisions are lost. Forgetting `& 0xFFFFFFFF`, so the number grows without bound.
