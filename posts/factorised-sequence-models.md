---
title: "Factorised Sequence Models: An Error Floor You Can Compute Before Training"
date: "2026-11-15"
tags: ["Research", "Under review"]
summary: "Latent-space trajectory balance puts a diagonal Gaussian head on a summary of the sequence. That head represents only rewards additive across positions, which leaves an irreducible error floor independent of network width — computable from the reward and the encoder before a single gradient step. On 138 cyclic gramicidin S analogues, the reward that matters sits outside the representable class."
---

# Factorised Sequence Models

> **Status: under double-blind review.** This post walks through the argument. The empirical content is a single negative result on a real peptide dataset, and the point of the paper is that you could have predicted it without running anything.

Training a GFlowNet over a masked diffusion model in *latent* space is an attractive shortcut. Rather than placing a policy on the combinatorial state — a partially masked sequence over a vocabulary — you encode the state to a vector and put a tractable density on that vector. The usual choice is a diagonal Gaussian head, because it is cheap, it gives you a log-density in closed form, and trajectory balance needs exactly that.

This paper is about what that choice silently gives up.

## The restriction

**A diagonal Gaussian head on a latent summary represents only rewards that are additive across sequence positions.**

The diagonal covariance makes the latent coordinates conditionally independent given the state, and the linear read-out from those coordinates to a log-reward turns that independence into a sum over positions. Whatever the encoder does upstream, the head can only express

$$
\log R(x) \;=\; \sum_{i=1}^{L} \phi_i(x_i) \;+\; c .
$$

Any reward with genuine interaction between positions — any epistatic reward, which in biology is most of them — lies outside this class.

![The representable class of a diagonal Gaussian head, and the floor outside it](assets/img/posts/factorised-floor.svg)
*Figure 1. (a) The head's representable class is the set of position-additive rewards; a reward with interaction terms sits outside it and the gap is the error of the closest additive reward. (b) Both objects that fix the gap — the frozen encoder and the reward — are available before training.*

## Why this is a floor, not an optimisation gap

The useful part is not the restriction itself but its consequence. Projecting the target onto the representable class leaves a residual, and that residual is an **irreducible error floor**: the best achievable distance from the reward-proportional target, over all parameter settings of the head.

Two properties make it worth stating as a theorem rather than a caveat.

**It is independent of network width.** The floor is a property of the *function class*, not the parameter count. Widening the encoder, deepening the trunk, training longer — none of it moves the floor, because none of it changes the fact that the head's log-density is a sum over conditionally independent coordinates. This is the part that routinely gets diagnosed as under-training. A loss curve that flattens above a floor looks exactly like a loss curve that needs more capacity, and the two call for opposite decisions.

**It is computable before training.** The floor is determined by two things you already have: the reward and the encoder. Not by anything the optimiser discovers. So it can be evaluated as a *feasibility test* for a design campaign — run it, and either the reward you care about is inside the representable class or it is not, before any compute is committed.

That ordering is the practical contribution. The field's normal workflow is to train, observe a disappointing sampler, and then argue about whether the cause was capacity, optimisation, reward noise or the objective. Here one of those four is settled up front, in closed form.

## Gramicidin S

The empirical section is one dataset and one negative result: **138 cyclic gramicidin S analogues**, with measured antibacterial potency.

Gramicidin S is a cyclic decapeptide, and the analogue series varies a small number of residue positions. What makes it a good test is that the potency variance across the series is *tight* — the interesting structure is in a narrow band, and it is exactly the kind of signal a design campaign would want a sampler to concentrate on.

The result: **that variance lies outside the representable class.** The position-additive projection of the reward cannot express it, so a latent trajectory-balance sampler with a diagonal Gaussian head has a floor above the structure that the campaign exists to exploit. Not "performs worse". Cannot represent.

I find this the most honest kind of empirical section to write, because the prediction came first. The floor was computed from the encoder and the assay before any sampler was trained, and the trained sampler then sat where the floor said it would.

## Alternatives

The paper is a limitation result, not a method paper, so I want to be careful about overclaiming the remedy. Three directions follow from the analysis, in increasing cost:

1. **Test first.** Compute the floor for your reward and encoder. If it is small, the diagonal head is a legitimate and cheap choice and you have a certificate saying so.
2. **Enrich the head, not the trunk.** The restriction comes from the *head's* factorisation, so a head with coupling between latent coordinates — low-rank covariance, autoregressive, a small normalising flow — changes the representable class, while widening the encoder does not. This is the direction I would bet on, because the extra cost sits in the cheapest part of the model.
3. **Leave latent space.** Put the policy back on the discrete state and pay the combinatorial cost. [Trajectory balance on the unmasking DAG](post.html?post=multi-step-diffusion-gflownets) is the version of that I work on, and it has no additive restriction — its own cost is a per-step network evaluation rather than a representational floor.

The general lesson generalises past this head: **a tractable density chosen for computational convenience is a hypothesis about the reward**, and it is usually left untested because the hypothesis is implicit in an architectural choice rather than written down anywhere. This paper writes one of them down and tests it.

*Questions and corrections welcome by [email](mailto:nadhir.hassen@adelaide.edu.au).*
