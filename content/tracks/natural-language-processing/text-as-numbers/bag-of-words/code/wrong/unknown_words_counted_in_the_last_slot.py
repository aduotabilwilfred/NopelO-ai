import numpy as np


import re

import numpy as np


def bag_of_words(text, vocab):
    if not isinstance(text, str):
        raise ValueError("text must be a string")
    vocab = list(vocab)
    if len(set(vocab)) != len(vocab):
        raise ValueError("vocab must not contain duplicates")
    index = {word: i for i, word in enumerate(vocab)}
    counts = np.zeros(len(vocab), dtype=int)
    for token in re.findall(r"[a-z0-9']+", text.lower()):
        counts[index.get(token, len(vocab) - 1) if len(vocab) else 0] += 1
    return counts
