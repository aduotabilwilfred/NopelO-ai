import numpy as np
from nopelo_testing import case, check


@case()
def the_shift_is_one_position(solution):
    logits = np.array([[0.0, 5.0], [5.0, 0.0], [0.0, 0.0]])
    tokens = np.array([0, 1, 1])
    loss, _ = solution.lm_loss(logits, tokens)
    expected = -np.mean([np.log(np.exp(5) / (np.exp(5) + 1)), np.log(1 / (1 + np.exp(5)))])
    check.value(loss, expected)


@case()
def perplexity_is_exp_of_loss(solution):
    rng = np.random.default_rng(0)
    loss, ppl = solution.lm_loss(rng.normal(size=(6, 5)), rng.integers(0, 5, size=6))
    check.value(ppl, np.exp(loss))


@case()
def matches_a_direct_calculation(solution):
    rng = np.random.default_rng(1)
    logits = rng.normal(size=(7, 6)) * 2
    tokens = rng.integers(0, 6, size=7)
    p = np.exp(logits) / np.exp(logits).sum(axis=1, keepdims=True)
    expected = -np.mean(np.log(p[np.arange(6), tokens[1:]]))
    check.value(solution.lm_loss(logits, tokens)[0], expected)


@case()
def huge_logits_stay_finite(solution):
    logits = np.array([[1000.0, 0.0, 0.0], [0.0, 1000.0, 0.0], [0.0, 0.0, 1000.0]])
    loss, ppl = solution.lm_loss(logits, np.array([2, 0, 1]))
    check.finite(np.array([loss, ppl]))
    check.value(loss, 0.0, atol=1e-9)


@case()
def a_wrong_prediction_is_punished(solution):
    logits = np.array([[0.0, 1000.0], [0.0, 0.0]])
    loss, _ = solution.lm_loss(logits, np.array([0, 0]))
    check.value(loss, 1000.0, rtol=1e-6)


@case()
def only_the_last_logits_row_is_unused(solution):
    base = np.zeros((4, 3))
    changed = base.copy()
    changed[-1] = [9.0, -9.0, 3.0]
    tokens = np.array([0, 1, 2, 1])
    check.value(solution.lm_loss(changed, tokens)[0], solution.lm_loss(base, tokens)[0])


@case()
def the_inputs_are_not_changed(solution):
    logits = np.array([[1.0, 2.0], [3.0, 4.0]])
    tokens = np.array([0, 1])
    solution.lm_loss(logits, tokens)
    check.value(logits, [[1, 2], [3, 4]])
    check.value(tokens, [0, 1])


@case(check_type="shape")
def returns_two_scalars(solution):
    out = solution.lm_loss(np.zeros((3, 4)), np.array([0, 1, 2]))
    check.value(len(out), 2)
    check.shape(np.asarray(out[0]), ())


@case(check_type="edge")
def one_token_raises(solution):
    check.raises(lambda: solution.lm_loss(np.zeros((1, 4)), np.array([0])), ValueError)


@case(check_type="edge")
def a_token_outside_the_vocabulary_raises(solution):
    check.raises(lambda: solution.lm_loss(np.zeros((3, 4)), np.array([0, 4, 1])), ValueError)
    check.raises(lambda: solution.lm_loss(np.zeros((3, 4)), np.array([0, -1, 1])), ValueError)


@case(check_type="edge")
def mismatched_lengths_raise(solution):
    check.raises(lambda: solution.lm_loss(np.zeros((3, 4)), np.array([0, 1])), ValueError)
