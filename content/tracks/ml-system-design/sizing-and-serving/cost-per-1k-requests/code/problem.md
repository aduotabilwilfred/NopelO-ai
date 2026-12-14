Implement `cost_per_1k(price_per_hour, replicas, qps_per_replica, utilization)`.

- Requests served per hour: `replicas * qps_per_replica * 3600 * utilization`.
- Cost per hour: `price_per_hour * replicas`.
- Return the dollars per 1,000 requests: `cost_per_hour / requests_per_hour * 1000`.

    cost_per_1k(2.5, 1, 20, 0.5)    # 0.069444...

## Constraints

- `price_per_hour >= 0`, `replicas >= 1`, `qps_per_replica > 0`, `0 < utilization <= 1`. Raise `ValueError` otherwise.
