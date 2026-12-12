import numpy as np
from nopelo_testing import case, check


@case()
def feeds_each_token_back_in(solution):
    W = np.full((3, 3), -30.0)
    W[0, 1] = W[1, 2] = W[2, 0] = 30.0
    check.value(solution.generate(W, 0, 7), [1, 2, 0, 1, 2, 0, 1])


@case()
def the_same_seed_repeats(solution):
    W = np.random.default_rng(0).normal(size=(5, 5))
    check.value(solution.generate(W, 2, 10, seed=7), solution.generate(W, 2, 10, seed=7))


@case()
def different_seeds_differ(solution):
    W = np.zeros((6, 6))
    outs = {tuple(solution.generate(W, 0, 12, seed=s).tolist()) for s in range(6)}
    check.value(bool(len(outs) > 1), True)


@case()
def a_flat_table_is_not_stuck(solution):
    out = solution.generate(np.zeros((4, 4)), 0, 200, seed=1)
    check.value(bool(len(set(out.tolist())) == 4), True)
    check.value(bool(np.abs(np.bincount(out, minlength=4) / 200 - 0.25).max() < 0.1), True)


@case()
def a_low_temperature_is_greedy(solution):
    W = np.array([[0.0, 1.0, 0.0], [0.0, 0.0, 1.0], [1.0, 0.0, 0.0]])
    check.value(solution.generate(W, 0, 6, temperature=0.01, seed=5), [1, 2, 0, 1, 2, 0])


@case()
def exact_draws_with_a_temperature(solution):
    W = np.array([[0.0, 1.0, 0.5], [0.3, 0.0, 1.0], [1.0, 0.5, 0.0]])
    check.value(solution.generate(W, 1, 6, temperature=2.0, seed=11), [0, 1, 2, 0, 0, 2])


@case()
def the_global_random_state_is_left_alone(solution):
    np.random.seed(123)
    expect = np.random.rand()
    np.random.seed(123)
    solution.generate(np.zeros((3, 3)), 0, 5, seed=0)
    check.value(np.random.rand(), expect)


@case(check_type="shape")
def returns_exactly_n_integers(solution):
    out = solution.generate(np.zeros((3, 3)), 0, 9)
    check.shape(out, (9,))
    check.value(bool(np.issubdtype(out.dtype, np.integer)), True)


@case(check_type="edge")
def zero_tokens(solution):
    check.shape(solution.generate(np.zeros((3, 3)), 0, 0), (0,))


@case(check_type="edge")
def a_bad_start_raises(solution):
    check.raises(lambda: solution.generate(np.zeros((3, 3)), 3, 2), ValueError)
    check.raises(lambda: solution.generate(np.zeros((3, 3)), -1, 2), ValueError)


@case(check_type="edge")
def a_table_that_is_not_square_raises(solution):
    check.raises(lambda: solution.generate(np.zeros((3, 4)), 0, 2), ValueError)


@case(check_type="edge")
def a_zero_temperature_raises(solution):
    check.raises(lambda: solution.generate(np.zeros((3, 3)), 0, 2, temperature=0.0), ValueError)
