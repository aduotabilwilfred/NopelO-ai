import numpy as np
from nopelo_testing import case, check


def _reference(tokens, V, steps, lr):
    tokens = np.asarray(tokens)
    xs, ys = tokens[:-1], tokens[1:]
    W = np.zeros((V, V))
    for _ in range(steps):
        grad = np.zeros_like(W)
        for x, y in zip(xs, ys):
            p = np.exp(W[x] - W[x].max())
            p /= p.sum()
            p[y] -= 1.0
            grad[x] += p / len(xs)
        W = W - lr * grad
    return W


@case()
def matches_a_loop_reference(solution):
    toks = np.array([0, 2, 1, 2, 0, 2, 2, 1, 0, 2])
    check.value(solution.train_bigram(toks, 3, steps=25, lr=0.7), _reference(toks, 3, 25, 0.7))


@case()
def a_shared_row_adds_up_its_pairs(solution):
    toks = np.array([0, 1, 0, 2, 0, 1])
    check.value(solution.train_bigram(toks, 3, steps=3, lr=1.0), _reference(toks, 3, 3, 1.0))


@case()
def the_loss_goes_down(solution):
    toks = np.random.default_rng(0).integers(0, 4, size=40)
    def loss(W):
        z = W[toks[:-1]]
        z = z - z.max(axis=1, keepdims=True)
        lp = z - np.log(np.exp(z).sum(axis=1, keepdims=True))
        return -lp[np.arange(len(toks) - 1), toks[1:]].mean()
    a = loss(solution.train_bigram(toks, 4, steps=5))
    b = loss(solution.train_bigram(toks, 4, steps=50))
    check.value(bool(b < a < np.log(4)), True)


@case()
def probabilities_approach_the_frequencies(solution):
    toks = np.array([0, 1, 0, 1, 0, 2, 0, 1])   # after 0 come 1, 1, 2, 1: frequencies 0.75 and 0.25
    W = solution.train_bigram(toks, 3, steps=3000, lr=1.0)
    p = np.exp(W[0]) / np.exp(W[0]).sum()
    check.value(p, [0.0, 0.75, 0.25], atol=0.02)


@case()
def zero_steps_returns_zeros(solution):
    check.value(solution.train_bigram(np.array([0, 1, 2]), 3, steps=0), np.zeros((3, 3)))


@case()
def a_token_that_is_never_current_keeps_a_zero_row(solution):
    W = solution.train_bigram(np.array([0, 1, 0, 1]), 3, steps=20)
    check.value(W[2], [0, 0, 0])


@case()
def the_inputs_are_not_changed(solution):
    toks = np.array([0, 1, 0, 1])
    solution.train_bigram(toks, 2, steps=5)
    check.value(toks, [0, 1, 0, 1])


@case(check_type="shape")
def a_square_table(solution):
    check.shape(solution.train_bigram(np.array([0, 1, 2, 3]), 5, steps=2), (5, 5))


@case(check_type="edge")
def one_token_raises(solution):
    check.raises(lambda: solution.train_bigram(np.array([0]), 2), ValueError)


@case(check_type="edge")
def a_token_outside_the_vocabulary_raises(solution):
    check.raises(lambda: solution.train_bigram(np.array([0, 3]), 3), ValueError)


@case(check_type="edge")
def bad_settings_raise(solution):
    check.raises(lambda: solution.train_bigram(np.array([0, 1]), 2, steps=-1), ValueError)
    check.raises(lambda: solution.train_bigram(np.array([0, 1]), 2, lr=0.0), ValueError)
