import numpy as np
from nopelo_testing import case, check


def _zero_params(d, H, hidden):
    return {
        "n_heads": H,
        "ln1_g": np.ones(d), "ln1_b": np.zeros(d), "ln2_g": np.ones(d), "ln2_b": np.zeros(d),
        "Wq": np.zeros((d, d)), "Wk": np.zeros((d, d)), "Wv": np.zeros((d, d)), "Wo": np.zeros((d, d)),
        "W1": np.zeros((d, hidden)), "b1": np.zeros(hidden), "W2": np.zeros((hidden, d)), "b2": np.zeros(d),
    }


@case()
def zero_weights_give_the_residual_stream_back(solution):
    x = np.random.default_rng(0).normal(size=(4, 4))
    check.value(solution.transformer_block(x, _zero_params(4, 2, 8)), x)


@case()
def a_zero_attention_adds_only_the_feed_forward_bias(solution):
    p = _zero_params(2, 1, 4)
    p["b2"] = np.array([1.0, -1.0])
    x = np.array([[0.0, 0.0], [1.0, 2.0]])
    check.value(solution.transformer_block(x, p), x + np.array([1.0, -1.0]))
