import numpy as np


def build_vocab(text):
    return list(dict.fromkeys(text))


def encode(text, vocab):
    index = {ch: i for i, ch in enumerate(vocab)}
    for ch in text:
        if ch not in index:
            raise ValueError(f"character {ch!r} is not in the vocabulary")
    return np.array([index[ch] for ch in text], dtype=int)


def decode(ids, vocab):
    return "".join(vocab[int(i)] for i in ids)
