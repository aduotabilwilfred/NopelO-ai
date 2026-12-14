## Approach: load first, then capacity

Little's law gives the load: `in_flight = qps * latency_s`. One replica safely holds `concurrency * target_util` requests, so the answer is the load divided by that, rounded **up**.

```
in_flight = qps * latency_s
usable = concurrency * target_util
return max(1, ceil(in_flight / usable))
```

## Check it on the example

200 x 0.05 = 10 in flight. Usable per replica = 4 x 0.5 = 2. 10 / 2 = 5 replicas.

## Details that are tested

An exact fit must not add a replica, so the code allows a tiny float tolerance before `ceil`. Zero traffic still returns 1. Invalid inputs raise `ValueError`.

## Common mistakes

Rounding to nearest instead of up. Forgetting the utilisation target. Using qps / concurrency without latency.
