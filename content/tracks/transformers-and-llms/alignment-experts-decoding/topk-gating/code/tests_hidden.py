import numpy as np
from nopelo_testing import case, check


@case()
def the_chosen_experts_depend_on_the_row(solution):
    out = solution.topk_gate(np.array([[0.0, 5.0, 1.0], [3.0, 0.0, 4.0]]), 1)
    check.value(out, [[0, 1, 0], [0, 0, 1]])


@case()
def the_weights_of_each_row_sum_to_one(solution):
    L = np.random.default_rng(0).normal(size=(6, 8))
    out = solution.topk_gate(L, 3)
    check.value(out.sum(axis=1), np.ones(6))
    check.value((out > 0).sum(axis=1), np.full(6, 3))


@case()
def the_softmax_is_over_the_kept_scores_only(solution):
    out = solution.topk_gate(np.array([[1.0, 1.0, -9.0, 0.0]]), 2)
    check.value(out, [[0.5, 0.5, 0.0, 0.0]])


@case()
def the_largest_scores_are_chosen_not_the_smallest(solution):
    out = solution.topk_gate(np.array([[-5.0, 3.0, 2.0, -1.0]]), 2)
    check.value(out[0, [1, 2]].sum(), 1.0)
    check.value(out[0, [0, 3]], [0.0, 0.0])


@case()
def ties_go_to_the_lower_expert(solution):
    out = solution.topk_gate(np.array([[1.0, 1.0, 1.0]]), 2)
    check.value(out, [[0.5, 0.5, 0.0]])


@case()
def k_equal_to_the_number_of_experts_is_a_plain_softmax(solution):
    L = np.array([[0.5, -1.0, 2.0]])
    e = np.exp(L - L.max()); e = e / e.sum()
    check.value(solution.topk_gate(L, 3), e)


@case(check_type="edge")
def huge_logits_stay_finite(solution):
    out = solution.topk_gate(np.array([[1000.0, 999.0, 0.0]]), 2)
    check.finite(out)
    check.value(out.sum(), 1.0)


@case()
def the_input_is_not_changed(solution):
    L = np.array([[2.0, 1.0, 0.0]])
    solution.topk_gate(L, 2)
    check.value(L, [[2, 1, 0]])


@case(check_type="shape")
def same_shape_as_the_logits(solution):
    check.shape(solution.topk_gate(np.zeros((4, 5)), 2), (4, 5))


@case(check_type="edge")
def k_above_the_number_of_experts_raises(solution):
    check.raises(lambda: solution.topk_gate(np.zeros((2, 3)), 4), ValueError)


@case(check_type="edge")
def k_of_zero_raises(solution):
    check.raises(lambda: solution.topk_gate(np.zeros((2, 3)), 0), ValueError)
