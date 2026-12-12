import numpy as np
from nopelo_testing import case, check


@case()
def every_token_has_mean_zero_and_unit_variance(solution):
    x = np.random.default_rng(0).normal(5, 3, size=(6, 16))
    out = solution.layer_norm(x, np.ones(16), np.zeros(16))
    check.value(out.mean(axis=-1), np.zeros(6), atol=1e-6)
    check.value(out.var(axis=-1), np.ones(6), atol=1e-3)


@case()
def gamma_scales_and_beta_shifts(solution):
    x = np.array([[1.0, 3.0, 5.0, 7.0]])
    base = solution.layer_norm(x, np.ones(4), np.zeros(4))
    out = solution.layer_norm(x, np.full(4, 2.0), np.full(4, 3.0))
    check.value(out, base * 2.0 + 3.0)


@case()
def each_feature_has_its_own_gamma(solution):
    x = np.array([[1.0, 3.0, 5.0, 7.0]])
    g = np.array([1.0, 2.0, 3.0, 4.0])
    base = solution.layer_norm(x, np.ones(4), np.zeros(4))
    check.value(solution.layer_norm(x, g, np.zeros(4)), base * g)


@case()
def tokens_do_not_affect_each_other(solution):
    rng = np.random.default_rng(1)
    x = rng.normal(size=(4, 8))
    g, b = rng.normal(size=8), rng.normal(size=8)
    y = x.copy()
    y[3] = rng.normal(size=8) * 10
    check.value(solution.layer_norm(x, g, b)[:3], solution.layer_norm(y, g, b)[:3])


@case()
def works_on_three_dimensional_input(solution):
    x = np.random.default_rng(2).normal(size=(2, 3, 8))
    out = solution.layer_norm(x, np.ones(8), np.zeros(8))
    check.value(out.mean(axis=-1), np.zeros((2, 3)), atol=1e-6)


@case()
def population_variance_not_sample_variance(solution):
    x = np.array([[0.0, 2.0]])
    check.value(solution.layer_norm(x, np.ones(2), np.zeros(2), eps=0.0), [[-1.0, 1.0]])


@case()
def the_inputs_are_not_changed(solution):
    x = np.array([[1.0, 2.0, 3.0]])
    g, b = np.ones(3), np.zeros(3)
    solution.layer_norm(x, g, b)
    check.value(x, [[1, 2, 3]])


@case(check_type="shape")
def keeps_the_shape(solution):
    check.shape(solution.layer_norm(np.ones((2, 5, 8)), np.ones(8), np.zeros(8)), (2, 5, 8))


@case(check_type="edge")
def gamma_of_the_wrong_size_raises(solution):
    check.raises(lambda: solution.layer_norm(np.ones((2, 4)), np.ones(3), np.zeros(4)), ValueError)


@case(check_type="edge")
def beta_of_the_wrong_size_raises(solution):
    check.raises(lambda: solution.layer_norm(np.ones((2, 4)), np.ones(4), np.zeros(5)), ValueError)
