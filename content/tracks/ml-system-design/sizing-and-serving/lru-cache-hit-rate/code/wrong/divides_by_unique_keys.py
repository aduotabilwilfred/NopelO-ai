from collections import OrderedDict


def lru_hit_rate(requests, capacity):
    reqs = list(requests)
    if capacity < 1 or len(reqs) == 0:
        raise ValueError("need capacity >= 1 and at least one request")
    cache = OrderedDict()
    hits = 0
    for key in reqs:
        if key in cache:
            hits += 1
            cache.move_to_end(key)
        else:
            cache[key] = True
            if len(cache) > capacity:
                cache.popitem(last=False)
    return hits / len(set(reqs))
