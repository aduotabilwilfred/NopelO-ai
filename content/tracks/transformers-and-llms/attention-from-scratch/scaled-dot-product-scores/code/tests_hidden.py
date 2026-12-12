import numpy as np
from nopelo_testing import case, check


@case()
def a_longer_vector_is_scaled_by_its_own_length(solution):
    Q = np.ones((1, 64))
    K = np.ones((1, 64))
    check.value(solution.attention_scores(Q, K), [[8.0]])


@case()
def different_numbers_of_queries_and_keys(solution):
    rng = np.random.default_rng(0)
    Q, K = rng.normal(size=(3, 4)), rng.normal(size=(5, 4))
    check.value(solution.attention_scores(Q, K), Q @ K.T / 2.0)


@case()
def a_query_is_not_symmetric_with_a_key(solution):
    Q = np.array([[1.0, 0.0], [0.0, 1.0]])
    K = np.array([[2.0, 0.0], [0.0, 3.0], [1.0, 1.0]])
    check.value(solution.attention_scores(Q, K), Q @ K.T / np.sqrt(2))
    check.value(solution.attention_scores(K, Q), (Q @ K.T / np.sqrt(2)).T)


@case()
def orthogonal_vectors_score_zero(solution):
    check.value(solution.attention_scores([[1.0, 0.0]], [[0.0, 5.0]]), [[0.0]])


@case()
def the_inputs_are_not_changed(solution):
    Q, K = np.array([[1.0, 2.0]]), np.array([[3.0, 4.0]])
    solution.attention_scores(Q, K)
    check.value(Q, [[1, 2]])
    check.value(K, [[3, 4]])


@case(check_type="shape")
def queries_by_keys(solution):
    check.shape(solution.attention_scores(np.ones((6, 64)), np.ones((9, 64))), (6, 9))


@case(check_type="edge")
def different_widths_raise(solution):
    check.raises(lambda: solution.attention_scores(np.ones((2, 3)), np.ones((2, 4))), ValueError)


@case(check_type="edge")
def a_vector_instead_of_a_matrix_raises(solution):
    check.raises(lambda: solution.attention_scores(np.ones(3), np.ones((2, 3))), ValueError)
