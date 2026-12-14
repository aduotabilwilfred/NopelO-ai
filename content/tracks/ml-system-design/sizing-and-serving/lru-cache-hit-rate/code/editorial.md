## Approach: an ordered dictionary is an LRU list

`OrderedDict` remembers insertion order. Move a key to the end on every touch, and the front is always the least recently used.

```
if key in cache:
    hits += 1
    cache.move_to_end(key)
else:
    cache[key] = True
    if len(cache) > capacity:
        cache.popitem(last=False)     # drop the front
```

## Check it on the example

With capacity 2 the request 1 hits only once (the third request), giving 1/6. With capacity 3 nothing useful is evicted, giving 3/6.

## Details that are tested

A hit must refresh the key. Eviction removes the front (`last=False`). Capacity below 1 or no requests raises `ValueError`.

## Common mistakes

Forgetting `move_to_end`, which turns LRU into FIFO. Evicting with `popitem(last=True)`, which drops the newest. Checking capacity before adding, so the cache holds one extra.
