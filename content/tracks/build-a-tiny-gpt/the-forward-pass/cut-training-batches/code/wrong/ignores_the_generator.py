import numpy as np


def build_vocab(text):
    return sorted(set(text))


def encode(text, vocab):
    index = {ch: i for i, ch in enumerate(vocab)}
    for ch in text:
        if ch not in index:
            raise ValueError(f"character {ch!r} is not in the vocabulary")
    return np.array([index[ch] for ch in text], dtype=int)


def decode(ids, vocab):
    return "".join(vocab[int(i)] for i in ids)


def get_batch(data, block, batch_size, rng):
    data = np.asarray(data)
    if len(data) < block + 1:
        raise ValueError("need at least block + 1 tokens")
    starts = np.random.default_rng(0).integers(0, len(data) - block, size=batch_size)
    x = np.stack([data[s:s + block] for s in starts])
    y = np.stack([data[s + 1:s + block + 1] for s in starts])
    return x, y
