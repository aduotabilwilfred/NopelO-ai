## Approach: dollars per hour over requests per hour

```
requests_per_hour = replicas * qps_per_replica * 3600 * utilization
cost_per_hour = price_per_hour * replicas
return cost_per_hour / requests_per_hour * 1000
```

## Check it on the example

20 x 3600 x 0.5 = 36,000 requests per hour. $2.50 / 36,000 x 1000 = $0.0694 per 1,000.

## Details that are tested

The replica count cancels out, so scaling out at the same utilisation does not change unit cost. Zero utilisation, utilisation above 1 or no replicas raises `ValueError`.

## Common mistakes

Forgetting the 3600. Ignoring utilisation. Reporting the cost per request rather than per thousand.
