## One sign flip handles both classes

The probability of class 0 is sigmoid(−x). So with `signed = x` for positives and `−x` for negatives, `p_t = sigmoid(signed)` in both cases.

```
log_pt = -np.logaddexp(0, -signed)
one_minus_pt = np.exp(-np.logaddexp(0, signed))
```

Both stay exact at logits where `np.log(sigmoid(x))` is already minus infinity.

## The normaliser

Adding more background boxes should not water down the positives. Dividing by the number of positives keeps the loss on the scale of the objects in the image.
