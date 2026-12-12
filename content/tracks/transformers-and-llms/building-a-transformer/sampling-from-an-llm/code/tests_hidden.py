import numpy as np
from nopelo_testing import case, check


def _ids(solution, logits, seeds, **kw):
    return np.array([solution.sample_next(logits, seed=s, **kw) for s in seeds])


@case()
def the_same_seed_gives_the_same_token(solution):
    check.value(solution.sample_next([0.1, 0.2, 0.3, 0.4], seed=5), solution.sample_next([0.1, 0.2, 0.3, 0.4], seed=5))


@case()
def exact_draws_for_fixed_seeds(solution):
    check.value(_ids(solution, np.zeros(8), [1, 2, 3, 4]), [4, 2, 0, 7])


@case()
def frequencies_follow_the_probabilities(solution):
    logits = np.log([0.5, 0.3, 0.2])
    ids = _ids(solution, logits, range(2000))
    check.value(np.bincount(ids, minlength=3) / 2000, [0.5, 0.3, 0.2], atol=0.04)


@case()
def top_k_never_leaves_the_top_k(solution):
    logits = np.log([0.5, 0.3, 0.15, 0.05])
    ids = _ids(solution, logits, range(300), top_k=2)
    check.value(set(ids.tolist()) == {0, 1}, True)


@case()
def top_p_cuts_the_tail(solution):
    logits = np.log([0.5, 0.3, 0.15, 0.05])
    two = _ids(solution, logits, range(300), top_p=0.75)
    three = _ids(solution, logits, range(300), top_p=0.85)
    check.value(set(two.tolist()) == {0, 1}, True)
    check.value(set(three.tolist()) == {0, 1, 2}, True)


@case()
def the_survivors_are_renormalised(solution):
    logits = np.log([0.5, 0.3, 0.15, 0.05])
    ids = _ids(solution, logits, range(2000), top_p=0.75)
    check.value(np.mean(ids == 0), 0.625, atol=0.04)


@case()
def a_tiny_top_p_still_keeps_one_token(solution):
    check.value(solution.sample_next(np.log([0.5, 0.3, 0.2]), top_p=0.01, seed=3), 0)


@case()
def a_high_temperature_flattens_the_choice(solution):
    ids = _ids(solution, [0.0, 1.0, 2.0, 3.0], range(2000), temperature=100.0)
    check.value(np.bincount(ids, minlength=4) / 2000, [0.25] * 4, atol=0.05)


@case()
def ties_keep_the_lower_id_first(solution):
    ids = _ids(solution, [1.0, 1.0, 1.0, 1.0], range(200), top_k=2)
    check.value(set(ids.tolist()) == {0, 1}, True)


@case(check_type="shape")
def returns_a_single_integer(solution):
    out = solution.sample_next([1.0, 2.0, 3.0], seed=1)
    check.shape(np.asarray(out), ())
    check.value(isinstance(out, int), True)


@case(check_type="edge")
def zero_temperature_raises(solution):
    check.raises(lambda: solution.sample_next([1.0, 2.0], temperature=0.0), ValueError)


@case(check_type="edge")
def a_bad_top_p_raises(solution):
    check.raises(lambda: solution.sample_next([1.0, 2.0], top_p=0.0), ValueError)
    check.raises(lambda: solution.sample_next([1.0, 2.0], top_p=1.5), ValueError)


@case(check_type="edge")
def a_negative_top_k_raises(solution):
    check.raises(lambda: solution.sample_next([1.0, 2.0], top_k=-1), ValueError)


@case(check_type="edge")
def a_matrix_of_logits_raises(solution):
    check.raises(lambda: solution.sample_next(np.zeros((2, 3))), ValueError)
