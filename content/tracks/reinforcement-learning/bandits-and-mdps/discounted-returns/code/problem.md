Implement `discounted_returns(rewards, gamma)`. `rewards` is a 1-D array of the rewards of one episode, in order. Return an array `G` of the same length, where

`G[t] = rewards[t] + gamma * G[t + 1]`, and the return after the last step is `0`.

    discounted_returns(np.array([1., 0., 4.]), 0.5)    # [2., 2., 4.]

## Constraints

- An empty reward list gives an empty array.
- Raise `ValueError` if `rewards` is not 1-D or `gamma` is outside `[0, 1]`.
- Do not change the input.
