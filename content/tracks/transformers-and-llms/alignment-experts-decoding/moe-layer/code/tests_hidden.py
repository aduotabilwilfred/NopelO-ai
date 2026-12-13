import numpy as np
from nopelo_testing import case, check


@case()
def k_one_sends_each_token_to_its_best_expert(solution):
    X = np.array([[1.0, 0.0], [1.0, 0.0]]); W = np.array([[[2.0], [0.0]], [[4.0], [0.0]]])
    out = solution.moe_forward(X, np.array([[5.0, 0.0], [0.0, 5.0]]), W, 1)
    check.value(out, [[2.0], [4.0]])


@case()
def unequal_gate_weights_mix_the_experts(solution):
    X = np.array([[1.0, 0.0]]); W = np.array([[[2.0], [0.0]], [[4.0], [0.0]]])
    out = solution.moe_forward(X, np.array([[np.log(3.0), 0.0]]), W, 2)
    check.value(out, [[0.75 * 2.0 + 0.25 * 4.0]])


@case()
def an_unselected_expert_has_no_influence(solution):
    rng = np.random.default_rng(0)
    X = rng.normal(size=(3, 4)); W = rng.normal(size=(5, 4, 2)); L = rng.normal(size=(3, 5))
    a = solution.moe_forward(X, L, W, 2)
    W2 = W.copy()
    for n in range(3):
        pass
    top = np.argsort(-L, axis=1)[:, :2]
    unused = [e for e in range(5) if all(e not in row for row in top)]
    for e in unused:
        W2[e] += 100.0
    check.value(solution.moe_forward(X, L, W2, 2), a)


@case()
def matches_a_loop_over_tokens_and_experts(solution):
    rng = np.random.default_rng(1)
    X = rng.normal(size=(4, 3)); W = rng.normal(size=(4, 3, 5)); L = rng.normal(size=(4, 4))
    exp = np.zeros((4, 5))
    for n in range(4):
        idx = np.argsort(-L[n], kind="stable")[:2]
        z = np.exp(L[n, idx] - L[n, idx].max()); z /= z.sum()
        for g, e in zip(z, idx):
            exp[n] += g * (X[n] @ W[e])
    check.value(solution.moe_forward(X, L, W, 2), exp)


@case()
def the_expert_index_is_not_shifted(solution):
    X = np.array([[1.0]]); W = np.array([[[1.0]], [[10.0]], [[100.0]]])
    check.value(solution.moe_forward(X, np.array([[0.0, 0.0, 9.0]]), W, 1), [[100.0]])
    check.value(solution.moe_forward(X, np.array([[9.0, 0.0, 0.0]]), W, 1), [[1.0]])


@case(check_type="shape")
def the_output_has_the_expert_width(solution):
    check.shape(solution.moe_forward(np.zeros((5, 3)), np.zeros((5, 4)), np.zeros((4, 3, 7)), 2), (5, 7))


@case()
def the_inputs_are_not_changed(solution):
    X = np.array([[1.0, 0.0]]); L = np.array([[1.0, 0.0]]); W = np.ones((2, 2, 1))
    solution.moe_forward(X, L, W, 1)
    check.value(X, [[1, 0]])
    check.value(L, [[1, 0]])


@case(check_type="edge")
def k_above_the_number_of_experts_raises(solution):
    check.raises(lambda: solution.moe_forward(np.zeros((1, 2)), np.zeros((1, 2)), np.zeros((2, 2, 1)), 3), ValueError)


@case(check_type="edge")
def mismatched_expert_counts_raise(solution):
    check.raises(lambda: solution.moe_forward(np.zeros((1, 2)), np.zeros((1, 3)), np.zeros((2, 2, 1)), 1), ValueError)
