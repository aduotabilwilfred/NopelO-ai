import numpy as np
from nopelo_testing import case, check


def _reference(X, y, Q):
    classes = np.unique(y)
    out = np.empty((len(Q), len(classes)))
    for j, c in enumerate(classes):
        Xc = X[y == c]
        mu, var = Xc.mean(axis=0), Xc.var(axis=0) + 1e-9
        out[:, j] = np.log(len(Xc) / len(X)) - 0.5 * np.sum(np.log(2 * np.pi * var) + (Q - mu) ** 2 / var, axis=1)
    return classes[np.argmax(out, axis=1)]


@case()
def matches_a_reference_on_random_data(solution):
    rng = np.random.default_rng(0)
    X = np.vstack([rng.normal(0, 1, size=(30, 3)), rng.normal(1.5, 2, size=(20, 3)), rng.normal(-2, 0.5, size=(10, 3))])
    y = np.array([0] * 30 + [1] * 20 + [2] * 10)
    Q = rng.normal(0, 2, size=(40, 3))
    check.value(solution.gaussian_nb_predict(X, y, Q), _reference(X, y, Q))


@case()
def the_prior_breaks_an_even_likelihood(solution):
    X = np.array([[-1.0], [1.0], [-1.0], [1.0], [-1.0], [1.0], [4.0], [6.0]])
    y = np.array([0, 0, 0, 0, 0, 0, 1, 1])
    X2 = np.array([[-1.0], [1.0], [4.0], [6.0]] * 1)
    check.value(solution.gaussian_nb_predict(np.array([[0.0], [2.0], [0.0], [2.0], [0.0], [2.0], [1.0], [3.0]]), y, np.array([[1.0]])), _reference(np.array([[0.0], [2.0], [0.0], [2.0], [0.0], [2.0], [1.0], [3.0]]), y, np.array([[1.0]])))


@case()
def a_wide_class_beats_a_narrow_one_far_from_both(solution):
    rng = np.random.default_rng(1)
    X = np.vstack([rng.normal(0, 0.2, size=(20, 1)), rng.normal(0, 3.0, size=(20, 1))])
    y = np.array([0] * 20 + [1] * 20)
    check.value(solution.gaussian_nb_predict(X, y, np.array([[6.0], [0.0]])), _reference(X, y, np.array([[6.0], [0.0]])))
    check.value(solution.gaussian_nb_predict(X, y, np.array([[6.0]])), [1])


@case()
def the_class_labels_need_not_start_at_zero(solution):
    X = np.array([[0.0], [0.1], [5.0], [5.1]])
    y = np.array([3, 3, 7, 7])
    check.value(solution.gaussian_nb_predict(X, y, np.array([[0.0], [5.0]])), [3, 7])


@case()
def many_features_do_not_underflow(solution):
    rng = np.random.default_rng(2)
    X = np.vstack([rng.normal(0, 1, size=(30, 800)), rng.normal(0.5, 1, size=(30, 800))])
    y = np.array([0] * 30 + [1] * 30)
    Q = rng.normal(0.5, 1, size=(10, 800))
    check.value(solution.gaussian_nb_predict(X, y, Q), _reference(X, y, Q))


@case()
def a_constant_feature_stays_finite(solution):
    X = np.array([[1.0, 0.0], [1.0, 0.1], [5.0, 3.0], [5.0, 3.1]])
    y = np.array([0, 0, 1, 1])
    out = solution.gaussian_nb_predict(X, y, np.array([[1.0, 0.05], [5.0, 3.05], [1.0, 3.0]]))
    check.value(out[:2], [0, 1])


@case()
def population_variance_not_sample_variance(solution):
    X = np.array([[0.3], [0.8], [0.3], [-2.9], [3.7], [2.3]])
    y = np.array([0, 0, 0, 1, 1, 1])
    Q = np.array([[-6.0], [-5.8], [-5.5], [-5.2], [-5.0], [-4.8], [-4.5], [-4.2], [-4.0], [-3.8], [-3.5], [-3.2], [-3.0], [-2.8], [-2.5], [-2.2], [-2.0], [-1.8], [-1.5], [-1.2], [-1.0], [-0.8], [-0.5], [-0.2], [0.0], [0.2], [0.5], [0.8], [1.0], [1.2], [1.5], [1.8], [2.0], [2.2], [2.5], [2.8], [3.0], [3.2], [3.5], [3.8], [4.0], [4.2], [4.5], [4.8], [5.0], [5.2], [5.5], [5.8], [6.0], [6.2], [6.5], [6.8], [7.0], [7.2], [7.5], [7.8], [8.0]])
    check.value(solution.gaussian_nb_predict(X, y, Q), [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1])


@case()
def the_inputs_are_not_changed(solution):
    X = np.array([[0.0], [1.0], [4.0], [5.0]])
    y = np.array([0, 0, 1, 1])
    Q = np.array([[2.0]])
    solution.gaussian_nb_predict(X, y, Q)
    check.value(X, [[0], [1], [4], [5]])
    check.value(Q, [[2.0]])


@case(check_type="shape")
def one_label_per_test_row(solution):
    X = np.array([[0.0], [1.0], [4.0], [5.0]])
    out = solution.gaussian_nb_predict(X, np.array([0, 0, 1, 1]), np.zeros((6, 1)))
    check.shape(out, (6,))


@case(check_type="edge")
def a_feature_mismatch_raises(solution):
    check.raises(lambda: solution.gaussian_nb_predict(np.ones((4, 2)), np.array([0, 0, 1, 1]), np.ones((1, 3))), ValueError)


@case(check_type="edge")
def a_label_length_mismatch_raises(solution):
    check.raises(lambda: solution.gaussian_nb_predict(np.ones((4, 2)), np.array([0, 1, 1]), np.ones((1, 2))), ValueError)
