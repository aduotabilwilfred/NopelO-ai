import numpy as np
from nopelo_testing import case, check


TEXT = "the cat sat on the mat. the dog sat on the log. a cat saw the dog. the dog saw a cat. " * 8


def _ref(p, gs, lr, b1=0.9, b2=0.99, eps=1e-8, wd=0.01):
    m = np.zeros_like(p); v = np.zeros_like(p)
    for t, g in enumerate(gs, 1):
        m = b1 * m + (1 - b1) * g; v = b2 * v + (1 - b2) * g * g
        p = p - lr * (m / (1 - b1 ** t) / (np.sqrt(v / (1 - b2 ** t)) + eps) + (wd if p.ndim == 2 else 0) * p)
    return p


@case()
def several_steps_match_the_formula(solution):
    r = np.random.default_rng(0); w, b = r.normal(size=(3, 4)), r.normal(size=5)
    gw, gb = [r.normal(size=(3, 4)) for _ in range(6)], [r.normal(size=5) for _ in range(6)]
    p, state = {"w": w.copy(), "b": b.copy()}, {}
    for i in range(6):
        solution.adamw_step(p, {"w": gw[i], "b": gb[i]}, state, 0.03)
    check.value(p["w"], _ref(w, gw, 0.03))
    check.value(p["b"], _ref(b, gb, 0.03))


@case()
def separate_states_are_independent(solution):
    g = {"b": np.array([1.0])}; a, b = {"b": np.array([0.0])}, {"b": np.array([0.0])}
    s = {}
    for _ in range(3):
        solution.adamw_step(a, g, s, 0.1)
    solution.adamw_step(b, g, {}, 0.1)
    check.value(b["b"], [-0.1], atol=1e-6)


def _run(solution, steps=60, seed=1):
    v = solution.build_vocab(TEXT); d = solution.encode(TEXT, v); r = np.random.default_rng(seed)
    cfg = dict(vocab=len(v), block=12, dim=24, heads=2, layers=1); p = solution.init_params(cfg, r)
    return p, cfg, d, solution.train(p, cfg, d, steps, 12, 0.01, r)


@case()
def the_first_loss_is_a_uniform_guess(solution):
    p, cfg, d, losses = _run(solution, 3)
    check.value(len(losses), 3)
    check.value(losses[0], np.log(cfg["vocab"]), atol=0.1)


@case()
def training_beats_letter_frequencies(solution):
    p, cfg, d, losses = _run(solution)
    f = np.bincount(d) / len(d); entropy = -np.sum(f * np.log(f))
    check.finite(losses)
    check.value(bool(np.mean(losses[-10:]) < 0.5 * entropy), True)


@case()
def params_are_updated_in_place(solution):
    p, cfg, d, losses = _run(solution, 5)
    fresh = solution.init_params(cfg, np.random.default_rng(1))
    check.value(bool(np.allclose(p["tok"], fresh["tok"])), False)


@case(check_type="edge")
def earlier_steps_are_still_in_the_file(solution):
    for name in ["build_vocab", "encode", "decode", "get_batch", "init_params", "embed", "softmax", "attention_forward", "layer_norm_forward", "mlp_forward", "block_forward", "gpt_forward", "cross_entropy", "layer_norm_backward", "mlp_backward", "attention_backward", "block_backward", "loss_and_grads"]:
        getattr(solution, name)
