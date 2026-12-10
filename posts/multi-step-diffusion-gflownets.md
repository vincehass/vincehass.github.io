---
title: "Multistep diffu-GFN: Trajectory Balance on the Unmasking DAG"
date: "2026-11-27"
tags: ["Research", "Tutorials", "Under review"]
summary: "Reward-proportional fine-tuning of a masked diffusion model is blocked by a likelihood that averages over L! unmasking orders. Treat the unmasking process as a DAG and fix the backward policy to the order prior, and the schedule probability cancels: what is left is per-step denoiser conditionals, with no ELBO and no one-pass surrogate."
---

# Multistep diffu-GFN: Trajectory Balance on the Unmasking DAG

> **Status: under double-blind review.** The evaluation in the paper is a *design*: predictions and refutation criteria are registered in advance so they cannot be adjusted to whatever the runs produce. A pilot established the cost accounting and exposed a training failure; nothing beyond that is claimed.

Molecules, peptides, promoters and aptamers are all strings over a small alphabet, and masked (absorbing-state) discrete diffusion has become the dominant way to generate them. Two of its properties make it attractive for design: it conditions on *any* pattern of revealed positions, so a designer can pin a motif and sample the rest, and it can reveal several positions in a single network evaluation.

Both properties get in the way the moment you want to fine-tune the model towards a reward.

## The likelihood problem

A design round assays on the order of a thousand distinct sequences, so what we want is a *library* covering the high-scoring region, not a single optimum. That is exactly the distribution

$$
\pi^\star(o) \;\propto\; \pi_{\mathrm{ref}}(o)\, e^{r(o)/\beta},
$$

and GFlowNets with trajectory balance train samplers towards it. But trajectory balance needs the probability the sampler assigns to a sequence, and for a masked diffusion model that probability marginalises over every order in which the positions could have been unmasked:

$$
\pi_\theta(o) \;=\; \sum_{\sigma \in S_L} p(\sigma) \prod_{t=1}^{L} \tilde f_\theta\big(o_{\sigma(t)} \mid o_{[\sigma(<t)]}\big)_{\sigma(t)} .
$$

That sum has $L!$ terms. Because the network input depends only on the *set* of revealed positions it collapses to a recursion over subsets — still $2^L$, with no polynomial-time algorithm known.

So practice picks one of two escapes, and neither is good. Estimate the likelihood from a single forward pass, which costs one evaluation but corresponds to a sampler that can only represent **product measures**. Or fall back on an **ELBO**, and optimise a surrogate whose gap to the quantity you wanted is not controlled. Everything in between had been neither implemented nor analysed.

## Unmasking as a GFlowNet on a DAG

The reframing is small and it removes the sum entirely. Stop treating the $L!$ orders as a nuisance to be marginalised, and treat the unmasking process as what it structurally is: **a GFlowNet over a directed acyclic graph whose nodes are partially revealed sequences.** A state is a sequence with some positions filled; an action reveals one or more of the rest; every path from the fully masked state ends at a complete sequence.

Trajectory balance on that DAG needs a forward policy and a *backward* policy. The backward policy is usually a modelling choice people agonise over. Here it is the whole trick: **fix it to the order prior.** The schedule probability then appears identically in the forward term and the backward term of the trajectory-balance constraint, and cancels.

![An order-prior backward policy cancels the schedule probability](assets/img/posts/order-prior.svg)
*Figure 1. The $L!$ sum is never formed. With the backward policy fixed to the order prior, the schedule factor is identical on both sides of the trajectory-balance constraint, and what remains is the per-step denoiser conditionals the network already produces.*

What is left to compute is exactly the per-step denoiser conditionals that the pre-trained model emits anyway. No marginalisation, no ELBO, no one-pass surrogate.

### Four guarantees

The construction is only worth the reframing if it comes with statements about what it does and does not buy. Four:

1. **Surrogate-free for Gibbs sampling.** The objective targets the Gibbs distribution directly, rather than a bound on it. There is no gap term to apologise for.
2. **Order-invariant for single-token blocks on strictly positive rewards.** Reveal one position per step and the fixed point does not depend on the order prior you chose. This matters because the order prior is the one piece of the construction a practitioner would otherwise have to tune, and over this regime there is nothing to tune.
3. **KL-bounded by the training residual plus a measurable reference-coherence term.** The distance from the trained sampler to the target is bounded by something you can watch during training, plus a term that quantifies how coherent the frozen reference is across unmasking orders — and that term is *measured*, not assumed away. A reference model that is internally inconsistent across orders is a real failure mode, and this makes it visible instead of silently inflating the bound.
4. **Block-level exactness conditions for $K < L$.** Reveal positions in $K$ blocks rather than $L$ steps and the construction still applies, with explicit conditions saying when the target remains representable — and a **product-measure floor at $K = 1$**, which is precisely the single-pass estimator above, now recovered as the degenerate case of the general result rather than as a separate method.

Point 4 is what makes $K$ a usable dial instead of a leap of faith, and it is worth its own section.

## The cost of a block schedule

A generation run is specified by a **decoding schedule**: an ordered partition $\mathsf{B} = (B_1, \dots, B_K)$ of the $L$ positions, where step $j$ reveals the positions in $B_j$ together, conditioned on everything revealed before. Revealing a set in one pass means drawing its tokens *independently*, because one forward pass produces one distribution per position and cannot express how those positions covary.

Fix $\mathsf{B}$ and each sequence has exactly one trajectory through it, so its probability is an exact product of $K$ computable factors.

![Three decoding schedules for a masked diffusion model](assets/img/posts/decoding-schedules.svg)
*Figure 2. The same model reaches the same sequence through decoding graphs costing one, $K$, or $L$ network evaluations. The right-hand column is the price each one pays, which the next paragraph makes precise.*

For any full-support target and any schedule, the lowest forward divergence attainable is

$$
\Delta(\mathsf{B}) \;=\; \min_{p \in \mathcal{F}(\mathsf{B})} \mathrm{KL}(\pi^\star \| p) \;=\; \sum_{j=1}^{K} \mathbb{E}_{o_{B_{<j}} \sim \pi^\star}\big[\mathrm{TC}_{\pi^\star}(o_{B_j} \mid o_{B_{<j}})\big],
$$

the **conditional total correlation within each step, summed over steps**. In words: the dependence the target creates *inside* a decoding step, which a step drawing its positions independently cannot express.

Four things make this useful.

1. It is computable from the target **before training**.
2. It is zero for single-position steps, for every reward; it equals the target's total dependence at $K=1$; and splitting a step never increases it.
3. Where $\Delta(\mathsf{B}) = 0$ it certifies that the target is *representable*, and hence that the global optimum is exactly $\pi^\star$ for **any** training divergence, not only the forward KL used to derive it.
4. Where $\Delta(\mathsf{B}) > 0$ it is a forward-KL lower bound and **not** a prediction of what a reverse-type objective attains — and we are explicit about that rather than quietly conflating the two. In a sweep of 140 targets with a positive ceiling, the forward ceiling exceeds the reverse in 83 cases and the reverse exceeds the forward in 57.

Point 4 is why every prediction involving a positive ceiling is registered as a *rank* prediction, tested by Spearman correlation across schedules. Reporting $\Delta$ as a predicted divergence would be wrong in a direction that happens to flatter the method.

## Which positions share a step

More steps are never worse — but that says nothing about how to spend a fixed budget. The intuitive rule is to read off the reward's dependency graph and fill each step with positions that are mutually *non-adjacent* in it. **That is the wrong test.**

Take a three-position target whose dependency graph is the path $1 - 2 - 3$, so positions 1 and 3 are non-adjacent. Two schedules use two steps and the same step sizes, differing only in order:

- $(\{1,3\}, \{2\})$ — the "non-adjacent" rule — has $\Delta > 0$ generically, because once position 2 has been marginalised out, 1 and 3 are dependent.
- $(\{2\}, \{1,3\})$ has $\Delta = 0$, because revealing 2 first renders 1 and 3 conditionally independent.

The right principle is an **elimination order**: reveal a *separating* set early, and what it separates may then be revealed together.

![Grouping versus splitting, and the separator-first schedule](assets/img/posts/separator-schedule.svg)
*Figure 3. Top: at identical $K$ and identical block sizes, grouping coupled positions traps their dependence while splitting them does not. Bottom: revealing separators first gives exact sampling in $O(\log L)$ steps on chain-structured targets, where grouping by non-adjacency gives no guarantee at all.*

### Robustness to a misspecified graph

Real targets are not exactly Markov with respect to a known graph. A transformer reference on SELFIES is dense; RNA rewards come from a *global* folding algorithm, so "base pairs are edges and junctions are separators" is a hypothesis about the reward, not a property of it.

So we prove the robust form. A separator schedule read off **any** graph $G$ costs at most

$$
\Delta(\mathsf{B}_G) \;\le\; \varepsilon_G \;:=\; \min_{\pi \in \mathcal{M}(G)} \mathrm{KL}(\pi^\star \| \pi),
$$

the information the target loses when projected onto $G$. The structural assumption thereby becomes a *measurable quantity* instead of a precondition: $\varepsilon_G$ is estimable, a graph with small $\varepsilon_G$ certifies its own schedule, and the construction degrades gracefully instead of simply failing. Enumerated checks show the bound is in fact conservative — $\mathcal{F}(\mathsf{B}_G)$ is typically strictly larger than $\mathcal{M}(G)$, so the schedule often does better than its own certificate promises.

## Per-token credit from learned state flows

A schedule with $K > 1$ raises a question a single step does not: when a sequence earns its reward, how much of it is due to the positions revealed at step $j$ — or to one token inside that step?

Using a **learned state flow** as a potential gives an exact per-step decomposition that leaves the target fixed, which is what lets credit be attributed per token rather than only per sequence. The variance identity

$$
\operatorname{Var}(\delta_{0:K}) \;=\; \sum_{j=1}^{K} \operatorname{Var}(a_j)\,\big(1 + (K-1)\bar\rho_K\big)
$$

names the quantity that governs how much short segments buy: the **step-credit correlation** $\bar\rho_K$. It is estimated from the same batch that computes the loss, needs no extra network evaluations, and predicts when a segment weighting will help — so we report it against $K$ as a diagnostic rather than treating the weighting as a hyperparameter to be swept blindly.

## Implementation pitfalls

**The reference must not depend on the schedule.** The natural implementation — score the frozen pre-trained network on the same graph the policy uses — is incorrect, and it invalidates the whole comparison. The trajectory-balance fixed point then depends on $\mathsf{B}$, so two schedules optimise towards two *different targets* and any comparison across $K$ confounds the schedule with the target. Worse, at zero reward the ceiling collapses to zero for every schedule, so the diagnostic carries no information. This is the one implementation detail that can manufacture the paper's own result, which is why an ablation measures it before any schedule comparison is read.

**The learned normaliser is a liability.** $\log Z_\theta$ must travel a range of order $L\log|\mathcal{V}|$ while the policy's outputs move by $O(1)$, so the two heads are badly scaled relative to one another. In a pilot, convergence was *bimodal* across seeds: at a sharp temperature one seed in six moved $\log Z_\theta$ to its correct scale and solved the target, while five stalled near initialisation and never left the near-uniform basin. The fix is to eliminate the parameter rather than tune it — minimising over $\log Z_\theta$ in closed form leaves a log-variance objective with no normaliser. The subtlety is that the segment losses training the state flow must then take the *variance* of each residual rather than its square, or $\log Z_\theta$ walks straight back in through $\Phi(s_0)$.

A small consequence worth stating: these losses need residuals to be **constant**, not zero. A residual that is constant and non-zero already pins the target; the constant merely records the mismatch between $\log Z_\theta$ and $\log Z$.

## Evaluation protocol

Four testbeds, chosen so that the structural assumption is strong in some and absent in others:

- **Synthetic targets** with a known dependency graph, where $\Delta(\mathsf{B})$ is computable exactly and every rank prediction can be checked against ground truth.
- **Molecule perturbation**, where a reference model over SELFIES is dense and the separator construction has to survive on a measured $\varepsilon_G$ rather than a true graph.
- **RNA design**, where the reward comes from a global folding algorithm — the case where "the graph" is explicitly a hypothesis about the reward.
- **QM9**, as the standard molecular point of comparison.

Predictions, acceptance intervals and refutation criteria are registered before any run, for the same reason they were in [the SpecWM-GFN programme](post.html?post=specwm-synthetic-gate): the interesting outcomes here are rank orderings across schedules, which are exactly the kind of result that is easy to read favourably after the fact.

## Scope and limitations

The ceiling is not specific to our objective. It lower-bounds **any monotone sampler** that writes each coordinate once and emits a block in parallel, whatever generator, path or objective produced its kernels — which covers discrete flow matching and $\tau$-leaping on absorbing chains. Randomised schedules are bounded instead by a weaker convex-hull quantity.

Two families fall outside, and we say so rather than stretching the argument:

- **Remasking and non-absorbing samplers** overwrite coordinates, so their terminal law is a marginal of a process on a larger state space and need not lie in the family at all.
- **Prefix-adaptive decoders**, which choose the next block from what has already been revealed — confidence- and entropy-based decoding, i.e. common practice — are also not covered. Conditioning on the realised schedule does not reduce them to the fixed case, because the event that a given schedule was realised is generally not a product set.

That second gap is real. It is also why the evaluation includes a remasking method deliberately as a boundary case: if it beats a zero-ceiling schedule at matched evaluations, that is evidence for remasking and against the sufficiency of monotone decoding, and we would report it as such.

## Summary

1. The $L!$ likelihood is an artefact of insisting on marginalising. Put the process on its DAG, fix the backward policy to the order prior, and the obstruction cancels — leaving an objective that is surrogate-free rather than a bound.
2. How many positions you reveal at once has a price, and the price is the target's within-step dependence — computable before training rather than discovered after it.
3. *Which* positions share a step matters as much as how many steps there are, and the obvious rule for choosing them is the wrong one.
4. The structural assumption that makes the good schedules work can be replaced by a number you can measure, which is what I expect to make this survive contact with targets that are not graphical.

*Questions and corrections welcome by [email](mailto:nadhir.hassen@adelaide.edu.au).*
