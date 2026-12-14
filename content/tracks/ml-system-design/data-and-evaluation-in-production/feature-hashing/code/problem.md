Implement `hash_features(tokens, n_buckets)`.

Hash every token with 32-bit FNV-1a over its UTF-8 bytes:

    h = 2166136261
    for each byte b: h = ((h ^ b) * 16777619) & 0xFFFFFFFF

The token goes to bucket `h % n_buckets`. Return a float array of length `n_buckets` where entry `j` counts the tokens in bucket `j`.

    hash_features(["a"], 4)    # fnv1a("a") = 3826002220, 3826002220 % 4 = 0, so [1., 0., 0., 0.]

## Constraints

- `n_buckets >= 1`. `tokens` is a list of strings (it may be empty). Raise `ValueError` if `n_buckets < 1`.
