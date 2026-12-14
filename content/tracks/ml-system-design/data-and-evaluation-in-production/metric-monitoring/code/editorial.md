## Approach: test first, then fold the value in

The baseline should describe the world before the new value. So test the gap against the baseline, and only if it passes, update the baseline.

```
baseline = x[0]
for t in range(1, n):
    if abs(x[t] - baseline) > threshold:
        return t
    baseline = alpha * x[t] + (1 - alpha) * baseline
return -1
```

## Check it on the example

Baselines: 10, 10, 10.5, 10.25. Gaps: 0, 1, 0.5, then |15 - 10.25| = 4.75 > 3 at index 4.

## Details that are tested

The comparison is strict. Jumps down alert as well as up. A fast baseline (large alpha) absorbs a slow drift; a slow one (small alpha) catches it. Invalid alpha or an empty series raises `ValueError`.

## Common mistakes

Updating the baseline before the test. Comparing with the previous raw value instead of the smoothed baseline. Alerting on `>=`. Forgetting the absolute value, so drops are missed.
