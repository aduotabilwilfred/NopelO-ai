import numpy as np
from nopelo_testing import case, check


CFG = dict(vocab=5, block=4, dim=8, heads=2, layers=2)


def _params(cfg=CFG, seed=0):
    """Weights made by the tests, so a step is judged on its own."""
    r = np.random.default_rng(seed)
    V, T, d = cfg["vocab"], cfg["block"], cfg["dim"]
    w = lambda *s: r.normal(0, 0.3, size=s)
    p = {"tok": w(V, d), "pos": w(T, d)}
    for i in range(cfg["layers"]):
        for n in ("ln1", "ln2"):
            p[f"h{i}.{n}.g"], p[f"h{i}.{n}.b"] = 1 + w(d), w(d)
        p[f"h{i}.qkv"], p[f"h{i}.proj"] = w(d, 3 * d), w(d, d)
        p[f"h{i}.fc1"], p[f"h{i}.fc1.b"] = w(d, 4 * d), w(4 * d)
        p[f"h{i}.fc2"], p[f"h{i}.fc2.b"] = w(4 * d, d), w(d)
    p["ln_f.g"], p["ln_f.b"], p["head"] = 1 + w(d), w(d), w(d, V)
    return p


TEXT = "the cat sat on the mat. the dog sat on the log. a cat saw the dog. the dog saw a cat. " * 8


@case()
def generates_past_the_block_size(solution):
    p = _params(); out = [2]
    for _ in range(9):
        out.append(int(np.argmax(solution.gpt_forward(p, CFG, np.array([out[-4:]]))[0][0, -1])))
    check.value(solution.generate(p, CFG, [2], 9, np.random.default_rng(0), temperature=0), out)


@case()
def samples_follow_the_model(solution):
    p = _params(); z = solution.gpt_forward(p, CFG, np.array([[3]]))[0][0, -1] / 0.7
    want = np.exp(z - z.max()); want /= want.sum(); r = np.random.default_rng(1)
    got = [solution.generate(p, CFG, [3], 1, r, temperature=0.7)[-1] for _ in range(1500)]
    check.value(np.bincount(got, minlength=5) / 1500, want, atol=0.05)


@case()
def top_k_never_leaves_the_best_k(solution):
    p = _params(); z = solution.gpt_forward(p, CFG, np.array([[3]]))[0][0, -1]; r = np.random.default_rng(2)
    got = {int(solution.generate(p, CFG, [3], 1, r, temperature=5.0, top_k=2)[-1]) for _ in range(150)}
    check.value(sorted(got), sorted(np.argsort(-z)[:2].tolist()))


@case(check_type="edge")
def small_cases(solution):
    p = _params(); r = np.random.default_rng(3)
    check.value(solution.generate(p, CFG, [1, 0], 0, r), [1, 0])
    check.shape(solution.generate(p, CFG, [1], 4, r, top_k=50), (5,))


@case()
def same_seed_same_text(solution):
    f = lambda s: solution.generate(_params(), CFG, [1], 30, np.random.default_rng(s), temperature=1.5)
    check.value(f(4), f(4))
    check.value(bool(np.array_equal(f(4), f(5))), False)


@case()
def perplexity_uses_every_full_window(solution):
    p = _params(); d = np.random.default_rng(6).integers(0, 5, size=13)
    x = np.stack([d[s:s + 4] for s in (0, 4, 8)]); y = np.stack([d[s + 1:s + 5] for s in (0, 4, 8)])
    check.value(solution.perplexity(p, CFG, d), np.exp(solution.cross_entropy(solution.gpt_forward(p, CFG, x)[0], y)[0]))


@case()
def your_gpt_learns_and_writes_real_words(solution):
    v = solution.build_vocab(TEXT); r = np.random.default_rng(1)
    cfg = dict(vocab=len(v), block=16, dim=32, heads=4, layers=2); p = solution.init_params(cfg, r)
    solution.train(p, cfg, solution.encode(TEXT, v), 120, 16, 0.005, r)
    unseen = solution.encode("the dog sat on the mat. a cat saw the cat. the cat sat on the log. ", v)
    check.bounded(solution.perplexity(p, cfg, unseen), 1.0, 2.5)
    text = solution.decode(solution.generate(p, cfg, solution.encode("the ", v), 60, r, temperature=0.3), v)
    words = text.replace(".", " ").split()[:-1]
    real = np.mean([w in set(TEXT.replace(".", " ").split()) for w in words])
    check.bounded(real, 0.8, 1.0)


@case(check_type="edge")
def earlier_steps_are_still_in_the_file(solution):
    for name in ["build_vocab", "encode", "decode", "get_batch", "init_params", "embed", "softmax", "attention_forward", "layer_norm_forward", "mlp_forward", "block_forward", "gpt_forward", "cross_entropy", "layer_norm_backward", "mlp_backward", "attention_backward", "block_backward", "loss_and_grads", "adamw_step", "train"]:
        getattr(solution, name)
