Implement `replicas_needed(qps, latency_s, concurrency, target_util=0.7)`.

- `in_flight = qps * latency_s` (Little's law).
- Each replica can safely hold `concurrency * target_util` requests.
- Return the smallest whole number of replicas that covers `in_flight`, as a Python `int`, and at least 1.

    replicas_needed(200, 0.05, 4, 0.5)    # 5

## Constraints

- `qps >= 0`, `latency_s > 0`, `concurrency >= 1`, and `0 < target_util <= 1`. Raise `ValueError` otherwise.
- Zero traffic still needs one replica.
