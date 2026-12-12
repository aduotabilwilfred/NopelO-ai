import numpy as np


import re

import numpy as np


def bag_of_words(text, vocab):
    vocab = list(vocab)
    index = {word: i for i, word in enumerate(vocab)}
    counts = np.zeros(len(vocab), dtype=int)
    for token in re.findall(r"[a-z0-9']+", text.lower()):
        if token in index:
            counts[index[token]] += 1
    return counts
