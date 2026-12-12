import numpy as np
from nopelo_testing import case, check


def _ref(X, y, Q, a=1.0):
    cl = np.unique(y); out = []
    sc = np.zeros((len(Q), len(cl)))
    for j, c in enumerate(cl):
        Xc = X[y == c]; p = (Xc.sum(0) + a) / (Xc.sum() + a * X.shape[1])
        sc[:, j] = np.log(len(Xc) / len(X)) + Q @ np.log(p)
    return cl[np.argmax(sc, axis=1)]


@case()
def matches_a_reference_on_random_counts(solution):
    rng = np.random.default_rng(0)
    X = np.vstack([rng.poisson([4, 1, 1, 0.2], size=(30, 4)), rng.poisson([0.5, 3, 2, 1], size=(20, 4)), rng.poisson([0.2, 0.2, 1, 5], size=(10, 4))]).astype(float)
    y = np.array([0] * 30 + [1] * 20 + [2] * 10); Q = rng.poisson([2, 2, 2, 2], size=(40, 4)).astype(float)
    check.value(solution.multinomial_nb_predict(X, y, Q), _ref(X, y, Q))


@case()
def smoothing_rescues_a_word_unseen_in_a_class(solution):
    X = np.array([[5.0, 0.0, 0.0], [0.0, 5.0, 0.0], [0.0, 5.0, 1.0]]); y = np.array([0, 1, 1])
    out = solution.multinomial_nb_predict(X, y, np.array([[3.0, 0.0, 1.0]]))
    check.value(out, _ref(X, y, np.array([[3.0, 0.0, 1.0]])))


@case()
def the_prior_matters_when_the_words_are_uninformative(solution):
    X = np.array([[1.0, 1.0]] * 9 + [[1.0, 1.0]]); y = np.array([0] * 9 + [1])
    check.value(solution.multinomial_nb_predict(X, y, np.array([[2.0, 2.0]])), [0])


@case()
def counts_are_used_not_just_presence(solution):
    X = np.array([[9.0, 1.0], [1.0, 9.0]]); y = np.array([0, 1])
    Q = np.array([[3.0, 2.0]])
    check.value(solution.multinomial_nb_predict(X, y, Q), _ref(X, y, Q))
    X2 = np.array([[6.0, 4.0], [4.0, 6.0]])
    check.value(solution.multinomial_nb_predict(X2, y, np.array([[1.0, 5.0]])), [1])


@case()
def alpha_controls_the_smoothing(solution):
    X = np.array([[2.0, 0.0], [0.0, 1.0]]); y = np.array([0, 1])
    Q = np.array([[1.0, 1.0]])
    check.value(solution.multinomial_nb_predict(X, y, Q, alpha=1.0), _ref(X, y, Q, 1.0))
    check.value(solution.multinomial_nb_predict(X, y, Q, alpha=50.0), _ref(X, y, Q, 50.0))


@case()
def labels_are_returned_not_indices(solution):
    X = np.array([[3.0, 0.0], [0.0, 3.0]]); y = np.array([7, 3])
    check.value(solution.multinomial_nb_predict(X, y, np.array([[2.0, 0.0], [0.0, 2.0]])), [7, 3])


@case()
def many_words_do_not_underflow(solution):
    rng = np.random.default_rng(1)
    X = np.vstack([rng.poisson(1.0, size=(20, 300)), rng.poisson(1.2, size=(20, 300))]).astype(float); y = np.array([0] * 20 + [1] * 20)
    Q = rng.poisson(1.2, size=(10, 300)).astype(float)
    check.value(solution.multinomial_nb_predict(X, y, Q), _ref(X, y, Q))


@case()
def the_inputs_are_not_changed(solution):
    X = np.array([[1.0, 0.0], [0.0, 1.0]]); Q = np.array([[1.0, 1.0]])
    solution.multinomial_nb_predict(X, np.array([0, 1]), Q)
    check.value(X, [[1, 0], [0, 1]])
    check.value(Q, [[1, 1]])


@case(check_type="shape")
def one_label_per_document(solution):
    out = solution.multinomial_nb_predict(np.ones((4, 3)), np.array([0, 0, 1, 1]), np.ones((6, 3)))
    check.shape(out, (6,))


@case(check_type="edge")
def a_vocabulary_mismatch_raises(solution):
    check.raises(lambda: solution.multinomial_nb_predict(np.ones((2, 3)), np.array([0, 1]), np.ones((1, 4))), ValueError)


@case(check_type="edge")
def negative_counts_raise(solution):
    check.raises(lambda: solution.multinomial_nb_predict(np.array([[1.0, -1.0], [1.0, 1.0]]), np.array([0, 1]), np.ones((1, 2))), ValueError)
