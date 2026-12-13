## Approach: queries, keys and values all come from the same tokens

Self-attention lets every token gather information from every other token. Three learned matrices turn the input into queries, keys and values. Scores come from queries against keys, the softmax turns each row into weights, and the output is a weighted blend of the values:

```
Q, K, V = X @ Wq, X @ Wk, X @ Wv
S = Q @ K.T / np.sqrt(d_k)
S = S - S.max(axis=1, keepdims=True)
W = np.exp(S) / np.exp(S).sum(axis=1, keepdims=True)
return W @ V, W
```

## Check it on the example

With `X` and all three weight matrices equal to the identity, `Q = K = V = I`. The scores are [[1, 0], [0, 1]] divided by `sqrt(2)`, so 0.707 on the diagonal. The softmax gives `e^0.707 / (e^0.707 + 1)`, about 0.670, to the token itself and 0.330 to the other: [[0.670, 0.330], [0.330, 0.670]].

## What the weights mean

Row `i` says how much token `i` listens to each token. Each row sums to 1, so the output is an average of the value vectors.

## Details that are tested

`out` has shape `(T, d_v)` and `weights` has shape `(T, T)`. `Wq` and `Wk` must share their second dimension, and all three matrices must have `d_model` rows. Raise `ValueError` otherwise. Do not change the inputs.

## Common mistakes

Taking the softmax over columns instead of rows. Forgetting the scaling. Computing the weights from `X` directly rather than from `Q` and `K`.
