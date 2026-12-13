import numpy as np
from nopelo_testing import case, check


@case()
def a_beam_of_one_is_greedy(solution):
    logp = np.log(np.array([[0.01, 0.59, 0.40], [0.34, 0.33, 0.33], [0.90, 0.05, 0.05]]))
    check.value(solution.beam_search(logp, 0, 2, 1), [0, 1, 0])


@case()
def the_start_token_is_included_and_the_length_is_steps_plus_one(solution):
    logp = np.log(np.full((4, 4), 0.25))
    out = solution.beam_search(logp, 2, 3, 2)
    check.shape(out, (4,))
    check.value(out[0], 2)


@case()
def the_score_is_cumulative(solution):
    logp = np.log(np.array([[0.1, 0.9, 0.0001], [0.5, 0.0001, 0.5], [0.5, 0.5, 0.0001]]))
    out = solution.beam_search(logp, 0, 3, 3)
    tot = sum(logp[a, b] for a, b in zip(out[:-1], out[1:]))
    best = max(sum(logp[a, b] for a, b in zip((0,) + s[:-1], s)) for s in [(a, b, c) for a in range(3) for b in range(3) for c in range(3)])
    check.value(tot, best)


@case()
def a_wide_beam_finds_the_best_sequence_overall(solution):
    rng = np.random.default_rng(0)
    P = rng.dirichlet(np.ones(4), size=4); logp = np.log(P)
    import itertools
    best = max(itertools.product(range(4), repeat=3), key=lambda s: sum(logp[a, b] for a, b in zip((1,) + s[:-1], s)))
    out = solution.beam_search(logp, 1, 3, 64)
    check.value(out, [1, *best])


@case()
def the_best_not_the_worst_beam_is_returned(solution):
    logp = np.log(np.array([[0.7, 0.3], [0.2, 0.8]]))
    check.value(solution.beam_search(logp, 0, 2, 3), [0, 0, 0])


@case()
def ties_keep_the_lower_token_first(solution):
    logp = np.log(np.full((3, 3), 1 / 3))
    check.value(solution.beam_search(logp, 1, 2, 2), [1, 0, 0])


@case()
def one_step_picks_the_most_likely_next_token(solution):
    logp = np.log(np.array([[0.2, 0.5, 0.3], [1 / 3, 1 / 3, 1 / 3], [1 / 3, 1 / 3, 1 / 3]]))
    check.value(solution.beam_search(logp, 0, 1, 2), [0, 1])


@case(check_type="shape")
def the_result_is_an_integer_array(solution):
    out = solution.beam_search(np.log(np.full((3, 3), 1 / 3)), 0, 4, 2)
    check.shape(out, (5,))
    check.value(bool(np.issubdtype(out.dtype, np.integer)), True)


@case(check_type="edge")
def a_negative_start_token_raises(solution):
    check.raises(lambda: solution.beam_search(np.log(np.full((3, 3), 1 / 3)), -1, 2, 2), ValueError)


@case(check_type="edge")
def a_zero_beam_width_raises(solution):
    check.raises(lambda: solution.beam_search(np.log(np.full((3, 3), 1 / 3)), 0, 2, 0), ValueError)
