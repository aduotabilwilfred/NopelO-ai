import numpy as np
from nopelo_testing import case, check


@case()
def a_single_value(solution):
    check.value(np.array(solution.gaussian_mle([3.0])), [3, 0])


@case()
def shifting_moves_only_the_mean(solution):
    x = np.array([1.0, 2.0, 6.0, 9.0])
    a, b = np.array(solution.gaussian_mle(x)), np.array(solution.gaussian_mle(x + 100))
    check.value(b, [a[0] + 100, a[1]])


@case()
def scaling_scales_both(solution):
    x = np.array([1.0, 2.0, 6.0, 9.0])
    a, b = np.array(solution.gaussian_mle(x)), np.array(solution.gaussian_mle(3 * x))
    check.value(b, 3 * a)


@case()
def nothing_fits_the_data_better(solution):
    x = np.random.default_rng(5).normal(3, 2, size=40)
    ll = lambda m, s: -len(x) * np.log(s) - ((x - m) ** 2).sum() / (2 * s ** 2)
    mu, sigma = solution.gaussian_mle(x)
    best = ll(mu, sigma)
    for m, s in [(mu + 0.1, sigma), (mu - 0.1, sigma), (mu, sigma * 1.1), (mu, sigma * 0.9)]:
        check.value(best >= ll(m, s), True)


@case()
def skewed_data_uses_the_mean_not_the_median(solution):
    check.value(solution.gaussian_mle([1, 1, 1, 10])[0], 3.25)


@case(check_type="shape")
def returns_a_pair(solution):
    check.shape(np.asarray(solution.gaussian_mle([1.0, 2.0, 3.0])), (2,))


@case(check_type="edge")
def empty_raises(solution):
    check.raises(lambda: solution.gaussian_mle([]), ValueError)


@case(check_type="edge")
def table_raises(solution):
    check.raises(lambda: solution.gaussian_mle([[1.0, 2.0], [3.0, 4.0]]), ValueError)
