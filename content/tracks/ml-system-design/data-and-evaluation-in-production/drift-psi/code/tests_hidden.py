import numpy as np
from nopelo_testing import case, check


def _ref(e_s, a_s, bins):
    inner = np.unique(np.quantile(e_s, np.linspace(0, 1, bins + 1))[1:-1])
    edges = np.concatenate([[-np.inf], inner, [np.inf]])
    e = np.maximum(np.histogram(e_s, bins=edges)[0] / len(e_s), 1e-4)
    a = np.maximum(np.histogram(a_s, bins=edges)[0] / len(a_s), 1e-4)
    return float(np.sum((a - e) * np.log(a / e)))


@case()
def matches_a_reference(solution):
    rng = np.random.default_rng(1)
    x, y = rng.normal(0, 1, 2000), rng.normal(0.5, 1.3, 1500)
    check.value(solution.psi(x, y), _ref(x, y, 10))


@case()
def a_bigger_shift_scores_higher(solution):
    rng = np.random.default_rng(2)
    x = rng.normal(size=3000)
    small = solution.psi(x, rng.normal(0.1, 1, 3000))
    big = solution.psi(x, rng.normal(1.5, 1, 3000))
    check.value(bool(big > small > 0), True)


@case()
def never_negative(solution):
    rng = np.random.default_rng(3)
    for s in range(5):
        v = solution.psi(rng.normal(size=400), rng.normal(rng.normal(), 1, 400), 8)
        check.value(bool(v >= 0), True)


@case()
def spread_change_without_a_mean_change(solution):
    rng = np.random.default_rng(4)
    x = rng.normal(0, 1, 4000)
    y = rng.normal(0, 2.5, 4000)
    check.value(bool(solution.psi(x, y) > 0.25), True)


@case()
def values_outside_the_reference_range_count(solution):
    x = np.arange(100.0)
    y = np.full(100, 1000.0)
    check.value(solution.psi(x, y, 4), _ref(x, y, 4))
    check.value(bool(solution.psi(x, y, 4) > 1), True)


@case()
def a_value_on_an_edge_goes_to_the_upper_bin(solution):
    x = np.arange(5.0)
    y = np.array([2.0, 2.0, 2.0, 0.0])
    check.value(solution.psi(x, y, 2), _ref(x, y, 2))


@case()
def uses_the_given_number_of_bins(solution):
    rng = np.random.default_rng(5)
    x, y = rng.normal(size=1000), rng.normal(0.3, 1, 1000)
    check.value(solution.psi(x, y, 4), _ref(x, y, 4))
    check.value(bool(abs(solution.psi(x, y, 4) - solution.psi(x, y, 20)) > 1e-6), True)


@case(check_type="edge")
def a_constant_reference_does_not_crash(solution):
    check.finite(solution.psi(np.ones(50), np.ones(50) * 2, 5))


@case(check_type="edge")
def empty_input_raises(solution):
    check.raises(lambda: solution.psi([], [1, 2], 5), ValueError)


@case(check_type="edge")
def one_bin_raises(solution):
    check.raises(lambda: solution.psi([1, 2, 3], [1, 2, 3], 1), ValueError)
