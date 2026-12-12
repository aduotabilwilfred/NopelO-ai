Implement `event_probability(outcomes, is_event)`, the probability of an event when every item in `outcomes` is equally likely.

    outcomes = [(a, b) for a in range(1, 7) for b in range(1, 7)]
    event_probability(outcomes, lambda o: o[0] + o[1] == 7)   # 0.1666...

Count the outcomes for which `is_event(outcome)` is true and divide by the number of outcomes.

## Constraints

- `outcomes` is any iterable, such as a list or a generator. It may contain repeats: a repeated outcome counts each time it appears.
- Raise `ValueError` if there are no outcomes. Return a plain `float`.
