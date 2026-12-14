Implement `lru_hit_rate(requests, capacity)`.

Replay `requests` (a list of hashable keys) through an LRU cache holding at most `capacity` keys.

- A key in the cache is a **hit**; it becomes the most recently used.
- A key not in the cache is a **miss**; it is added as the most recently used, and if the cache is over capacity the least recently used key is removed.
- Return `hits / len(requests)` as a float.

    lru_hit_rate([1, 2, 1, 3, 2, 1], 2)    # 0.1666...
    lru_hit_rate([1, 2, 1, 3, 2, 1], 3)    # 0.5

## Constraints

- `capacity >= 1` and `requests` must be non-empty. Raise `ValueError` otherwise.
