Write two functions.

`generate(params, cfg, idx, n_new, rng, temperature=1.0, top_k=None)` returns a 1-D integer array: the prompt `idx` (at least one id) followed by `n_new` new ids. At each step:

- run the model on the last `cfg["block"]` ids and take the logits of the final position
- if `temperature == 0`, take the largest logit
- otherwise divide by the temperature, keep only the `top_k` largest if it is given, and sample from the softmax with `rng.choice(vocab, p=probs)`

`perplexity(params, cfg, data)` returns `exp(loss)` as a float. Cut `data` into windows that start at 0, block, 2 × block and so on, using every start `s` with `s + block + 1 <= len(data)`, and take the mean loss over all of them.

## Constraints

- `top_k` larger than the vocabulary means no limit.
- With `n_new = 0`, return the prompt.
- The same rng seed must give the same text.
