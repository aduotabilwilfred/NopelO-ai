## Approach: score each position against the token that came next

A language model reads a sentence and, at each position, predicts the following token. Row `t` of `logits` scores what comes after position `t`, so it is compared with `tokens[t + 1]`. The loss is the average negative log-probability of those right answers:

```
z = logits[:-1]
targets = tokens[1:]
z = z - z.max(axis=1, keepdims=True)
log_probs = z - np.log(np.exp(z).sum(axis=1, keepdims=True))
loss = -log_probs[np.arange(len(targets)), targets].mean()
perplexity = np.exp(loss)
```

The last position has nothing to predict, so only `T - 1` positions are scored.

## Check it on the example

Four-token vocabulary, all logits 0, so every token has probability 0.25. The loss is `-log(0.25) = 1.3863` and the perplexity is `exp(1.3863) = 4`.

## Reading perplexity

Perplexity is the effective number of tokens the model is choosing between. Here the model knows nothing, so it is as unsure as picking among 4 equally. A better model has a lower perplexity, and a perfect one would reach 1.

## Staying finite

Working with log-probabilities and subtracting the row maximum means huge logits such as 1000 do not overflow, and a wrong token with probability near 0 gives a large but finite loss.

## Details that are tested

Raise `ValueError` if the shapes do not match, if `T < 2`, or if a token is not an integer in `[0, V)`. Return two plain floats. Do not change the inputs.

## Common mistakes

Comparing row `t` with `tokens[t]` instead of `tokens[t + 1]`. Computing softmax then log. Averaging over `T` rather than `T - 1`.
