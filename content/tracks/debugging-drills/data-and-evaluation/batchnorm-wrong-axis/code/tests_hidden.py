import numpy as np
from nopelo_testing import case, check


@case()
def columns_have_zero_mean_and_unit_variance(solution):
    x = np.random.default_rng(0).normal(5, 3, size=(64, 5))
    out = solution.batch_norm(x, np.ones(5), np.zeros(5), 1e-8)
    check.value(out.mean(axis=0), np.zeros(5), atol=1e-6)
    check.value(out.var(axis=0), np.ones(5), atol=1e-4)


@case()
def matches_a_reference(solution):
    x = np.random.default_rng(1).normal(size=(10, 3)); g = np.array([1.0, 2.0, 0.5]); b = np.array([0.1, -1.0, 3.0])
    ref = g * (x - x.mean(0)) / np.sqrt(x.var(0) + 1e-5) + b
    check.value(solution.batch_norm(x, g, b), ref)


@case()
def gamma_scales_and_beta_shifts_each_feature(solution):
    x = np.random.default_rng(2).normal(size=(30, 2))
    out = solution.batch_norm(x, np.array([2.0, 3.0]), np.array([5.0, -5.0]), 1e-8)
    check.value(out.mean(axis=0), [5.0, -5.0], atol=1e-5)
    check.value(out.std(axis=0), [2.0, 3.0], atol=1e-3)


@case(check_type="edge")
def a_constant_feature_is_finite(solution):
    x = np.array([[1.0, 7.0], [2.0, 7.0], [3.0, 7.0]])
    out = solution.batch_norm(x, np.ones(2), np.zeros(2))
    check.finite(out)
    check.value(out[:, 1], [0.0, 0.0, 0.0], atol=1e-6)


@case()
def a_feature_does_not_depend_on_another(solution):
    x = np.random.default_rng(3).normal(size=(12, 3)); y = x.copy(); y[:, 2] *= 100
    a = solution.batch_norm(x, np.ones(3), np.zeros(3)); b = solution.batch_norm(y, np.ones(3), np.zeros(3))
    check.value(a[:, :2], b[:, :2])


@case(check_type="shape")
def keeps_the_shape(solution):
    check.shape(solution.batch_norm(np.ones((4, 6)), np.ones(6), np.zeros(6)), (4, 6))
