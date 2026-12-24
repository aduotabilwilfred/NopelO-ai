Two functions, for one group of G answers padded to length T.

`group_advantages(rewards)` returns `(r - mean(r)) / std(r)` with the population standard deviation, or zeros when std is 0.

`grpo_loss(logp, logp_old, logp_ref, rewards, mask, eps=0.2, beta=0.04)` takes the log-probability of each token under the current, old and reference policies, all of shape (G, T), and a mask that is 1 on real tokens. With A the advantage of the token's answer:

    rho = exp(logp - logp_old)
    x   = exp(logp_ref - logp)
    kl  = x - log(x) - 1
    j   = min(rho * A, clip(rho, 1 - eps, 1 + eps) * A) - beta * kl

Average j over the real tokens of each answer, then over the G answers. Return minus that number, as a float.

## Constraints

- Padding must not affect the result, whatever values it holds.
- Every answer has at least one real token.
