import numpy as np
from nopelo_testing import case, check


@case()
def a_zero_b_leaves_the_model_unchanged(solution):
    rng = np.random.default_rng(0)
    x = rng.normal(size=(3, 5)); W = rng.normal(size=(5, 4)); A = rng.normal(size=(5, 2))
    check.value(solution.lora_forward(x, W, A, np.zeros((2, 4)), 16.0), x @ W)


@case()
def merging_the_weights_gives_the_same_output(solution):
    rng = np.random.default_rng(1)
    x = rng.normal(size=(3, 5)); W = rng.normal(size=(5, 4)); A = rng.normal(size=(5, 2)); B = rng.normal(size=(2, 4))
    check.value(solution.lora_forward(x, W, A, B, 6.0), x @ (W + (6.0 / 2) * (A @ B)))


@case()
def the_scale_is_alpha_over_the_rank(solution):
    x = np.array([[1.0]]); W = np.array([[0.0]])
    A = np.ones((1, 4)); B = np.ones((4, 1))
    check.value(solution.lora_forward(x, W, A, B, 8.0), [[8.0 / 4 * 4]])


@case()
def the_base_weights_are_included(solution):
    out = solution.lora_forward(np.array([[2.0]]), np.array([[5.0]]), np.array([[1.0]]), np.array([[3.0]]), 1.0)
    check.value(out, [[10.0 + 6.0]])


@case()
def the_update_is_low_rank(solution):
    rng = np.random.default_rng(2)
    A = rng.normal(size=(6, 2)); B = rng.normal(size=(2, 6))
    delta = solution.lora_forward(np.eye(6), np.zeros((6, 6)), A, B, 2.0)
    check.value(int(np.linalg.matrix_rank(delta)), 2)


@case()
def parameter_counts(solution):
    check.value(solution.lora_param_counts(4, 4, 1), [16, 8])
    check.value(solution.lora_param_counts(4096, 11008, 16), [4096 * 11008, 16 * (4096 + 11008)])


@case()
def the_adapter_has_fewer_parameters_for_a_small_rank(solution):
    full, lora = solution.lora_param_counts(512, 256, 4)
    check.value(bool(lora < full), True)
    check.value(lora, 4 * 768)


@case()
def the_inputs_are_not_changed(solution):
    x = np.ones((1, 2)); W = np.ones((2, 2)); A = np.ones((2, 1)); B = np.ones((1, 2))
    solution.lora_forward(x, W, A, B, 1.0)
    check.value(W, np.ones((2, 2)))
    check.value(B, np.ones((1, 2)))


@case(check_type="shape")
def output_shape(solution):
    check.shape(solution.lora_forward(np.ones((7, 5)), np.ones((5, 3)), np.ones((5, 2)), np.ones((2, 3)), 1.0), (7, 3))


@case(check_type="edge")
def b_of_the_wrong_shape_raises(solution):
    check.raises(lambda: solution.lora_forward(np.ones((1, 5)), np.ones((5, 3)), np.ones((5, 2)), np.ones((3, 3)), 1.0), ValueError)


@case(check_type="edge")
def a_of_the_wrong_height_raises(solution):
    check.raises(lambda: solution.lora_forward(np.ones((1, 5)), np.ones((5, 3)), np.ones((4, 2)), np.ones((2, 3)), 1.0), ValueError)


@case(check_type="edge")
def a_zero_rank_raises(solution):
    check.raises(lambda: solution.lora_param_counts(4, 4, 0), ValueError)
