## Generation

```
window = np.array([out[-cfg["block"]:]])
logits = gpt_forward(params, cfg, window)[0][0, -1]
```

A negative slice handles both cases: shorter than the block (take everything) and longer (take the most recent part).

For top-k, set every other logit to minus infinity before the softmax. The probabilities of the kept ones then sum to 1 without a second step.

## Perplexity

`range(0, len(data) - T, T)` gives every start with room for one extra token. Stack the windows into one batch, reuse `cross_entropy` and take the exponential.

## What you have built

One file, about 200 lines of NumPy: tokenizer, batches, attention, layer norm, a full backward pass, AdamW and a sampler. The large models change the size, the data and the hardware. The parts are the ones you wrote.
