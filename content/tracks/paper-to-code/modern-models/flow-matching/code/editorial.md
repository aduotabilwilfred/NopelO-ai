## One time for each example

The only trap in the first function is the shape of `t`. Give it extra axes of length 1 so that it broadcasts over everything but the batch.

```
t = t.reshape((-1,) + (1,) * (x0.ndim - 1))
```

## Sampling

Euler's method: at time i / steps, move by velocity / steps.

```
x = x + velocity(x, np.full(len(x), i / steps)) / steps
```

Straight paths are what make a small number of steps work. On a perfectly straight path, one Euler step would already be exact.

## Training in one line

Draw noise, data and t, then minimise the mean of (vθ(x_t, t) − target)².
