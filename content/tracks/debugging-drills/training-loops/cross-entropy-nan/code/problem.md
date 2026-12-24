`cross_entropy_from_logits(logits, labels)` returns the mean softmax cross-entropy loss. `logits` has shape `(batch, classes)` and `labels` holds the integer class of each row.

It overflows for large logits and returns `inf` or `nan` when the model is confidently wrong. Fix it so it is finite for any finite logits and still equals

    mean( -log softmax(logits)[i, labels[i]] )
