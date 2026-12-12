import numpy as np
from nopelo_testing import case, check


def _reference(X, n):
    Xc = X - X.mean(axis=0)
    vals, vecs = np.linalg.eigh(Xc.T @ Xc / (len(X) - 1))
    o = np.argsort(vals)[::-1]
    vals, vecs = np.clip(vals[o], 0, None), vecs[:, o]
    for j in range(vecs.shape[1]):
        if vecs[np.argmax(np.abs(vecs[:, j])), j] < 0:
            vecs[:, j] = -vecs[:, j]
    return Xc @ vecs[:, :n], (vals / vals.sum())[:n]


@case()
def matches_a_reference_on_random_data(solution):
    X = np.random.default_rng(0).normal(size=(30, 4)) @ np.diag([3.0, 2.0, 1.0, 0.5]) + 5.0
    Z, ratio = solution.pca(X, 2)
    rz, rr = _reference(X, 2)
    check.value(Z, rz)
    check.value(ratio, rr)


@case()
def the_signs_follow_the_convention(solution):
    X = np.array([[2.0, -1.0], [1.0, 1.0], [-1.0, 3.0], [-2.0, -3.0], [0.0, 0.0]])
    Z, _ = solution.pca(X, 2)
    rz, _ = _reference(X, 2)
    check.value(Z, rz)


@case()
def components_come_out_largest_variance_first(solution):
    X = np.random.default_rng(1).normal(size=(50, 3)) * np.array([0.5, 4.0, 1.0])
    Z, ratio = solution.pca(X, 3)
    check.value(bool(np.all(np.diff(ratio) <= 1e-12)), True)
    check.value(bool(np.all(np.diff(Z.var(axis=0, ddof=1)) <= 1e-9)), True)


@case()
def all_components_explain_everything(solution):
    X = np.random.default_rng(2).normal(size=(20, 5))
    _, ratio = solution.pca(X, 5)
    check.value(float(ratio.sum()), 1.0)


@case()
def projected_variance_equals_the_eigenvalue(solution):
    X = np.random.default_rng(3).normal(size=(40, 3)) * np.array([2.0, 1.0, 0.3])
    Z, ratio = solution.pca(X, 2)
    total = np.trace(np.cov(X, rowvar=False))
    check.value(Z.var(axis=0, ddof=1) / total, ratio)


@case()
def the_projection_is_centred(solution):
    X = np.random.default_rng(4).normal(size=(25, 3)) + 100.0
    Z, _ = solution.pca(X, 2)
    check.value(Z.mean(axis=0), np.zeros(2), atol=1e-8)


@case()
def projected_columns_are_uncorrelated(solution):
    X = np.random.default_rng(5).normal(size=(60, 3)) @ np.array([[2.0, 0.5, 0.0], [0.0, 1.0, 0.3], [0.0, 0.0, 0.2]])
    Z, _ = solution.pca(X, 3)
    c = np.cov(Z, rowvar=False)
    check.value(c - np.diag(np.diag(c)), np.zeros((3, 3)), atol=1e-8)


@case()
def constant_data_gives_zero_ratios(solution):
    Z, ratio = solution.pca(np.ones((5, 3)) * 7.0, 2)
    check.finite(Z)
    check.finite(ratio)
    check.value(ratio, [0.0, 0.0])


@case()
def the_input_is_not_changed(solution):
    X = np.array([[1.0, 2.0], [3.0, 5.0], [4.0, 4.0]])
    solution.pca(X, 1)
    check.value(X, [[1, 2], [3, 5], [4, 4]])


@case(check_type="shape")
def projected_shape(solution):
    Z, ratio = solution.pca(np.random.default_rng(6).normal(size=(12, 5)), 3)
    check.shape(Z, (12, 3))
    check.shape(ratio, (3,))


@case(check_type="edge")
def too_many_components_raise(solution):
    check.raises(lambda: solution.pca(np.ones((4, 2)), 3), ValueError)


@case(check_type="edge")
def zero_components_raise(solution):
    check.raises(lambda: solution.pca(np.ones((4, 2)), 0), ValueError)


@case(check_type="edge")
def a_single_row_raises(solution):
    check.raises(lambda: solution.pca(np.ones((1, 2)), 1), ValueError)
