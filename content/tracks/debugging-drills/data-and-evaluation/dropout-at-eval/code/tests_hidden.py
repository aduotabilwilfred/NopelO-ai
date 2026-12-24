import numpy as np
from nopelo_testing import case, check


@case()
def evaluation_is_deterministic_and_unchanged(solution):
    x = np.random.default_rng(0).normal(size=(5, 6))
    check.value(solution.dropout(x, 0.4, False, 1), x)
    check.value(solution.dropout(x, 0.4, False, 2), x)


@case()
def training_keeps_the_mean(solution):
    x = np.ones(200_000)
    out = solution.dropout(x, 0.3, True, 0)
    check.value(out.mean(), 1.0, atol=0.01)


@case()
def about_p_of_the_activations_are_zeroed(solution):
    out = solution.dropout(np.ones(100_000), 0.25, True, 3)
    check.value(float(np.mean(out == 0)), 0.25, atol=0.01)


@case()
def survivors_are_scaled_up(solution):
    out = solution.dropout(np.ones(1000), 0.5, True, 4)
    check.value(sorted(set(np.round(out, 6).tolist())), [0.0, 2.0])


@case()
def the_same_seed_gives_the_same_mask(solution):
    x = np.arange(50.0)
    check.value(solution.dropout(x, 0.5, True, 7), solution.dropout(x, 0.5, True, 7))


@case(check_type="edge")
def p_zero_changes_nothing_in_training(solution):
    x = np.arange(5.0)
    check.value(solution.dropout(x, 0.0, True, 0), x)


@case(check_type="edge")
def evaluation_returns_a_copy(solution):
    x = np.arange(4.0); out = solution.dropout(x, 0.5, False, 0); out[0] = 99
    check.value(x, [0, 1, 2, 3])


@case(check_type="edge")
def a_rate_of_one_raises(solution):
    check.raises(lambda: solution.dropout(np.ones(3), 1.0, True, 0), ValueError)
