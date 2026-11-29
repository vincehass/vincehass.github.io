---
title: "Multi-Step Diffusion GFlowNets: What a Decoding Schedule Costs"
date: "2026-11-27"
tags: ["Research", "Tutorials", "Under review"]
summary: "Fine-tuning a masked diffusion model to sample in proportion to a reward forces a choice made unthinkingly: how many positions to reveal at once, and which ones. That choice has a price, and the price is computable before training."
---

# Multi-Step Diffusion GFlowNets: What a Decoding Schedule Costs

> **Status: under review (ICLR 2026).** The evaluation in the paper is a *design*: predictions and refutation criteria are registered in advance so they cannot be adjusted to whatever the runs produce. A pilot established the cost accounting and exposed a training failure; nothing beyond that is claimed.

Molecules, peptides, promoters and aptamers are all strings over a small alphabet, and masked (absorbing-state) discrete diffusion has become the dominant way to generate them. Two of its properties make it attractive for design: it conditions on *any* pattern of revealed positions, so a designer can pin a motif and sample the rest, and it can reveal several positions in a single network evaluation.

That second property is where the trouble is.

## The obstacle

A design round assays on the order of a thousand distinct sequences, so what we want is a *library* covering the high-scoring region, not a single optimum. That is exactly the distribution

$$
\pi^\star(o) \;\propto\; \pi_{\mathrm{ref}}(o)\, e^{r(o)/\beta},
$$

and GFlowNets with trajectory balance train samplers towards it. But trajectory balance needs the probability the sampler assigns to a sequence, and for a masked diffusion model that probability marginalises over every order in which the positions could have been unmasked:

$$
\pi_\theta(o) \;=\; \sum_{\sigma \in S_L} p(\sigma) \prod_{t=1}^{L} \tilde f_\theta\big(o_{\sigma(t)} \mid o_{[\sigma(<t)]}\big)_{\sigma(t)} .
$$

That sum has $L!$ terms. Because the network input depends only on the *set* of revealed positions it collapses to a recursion over subsets — still $2^L$, with no polynomial-time algorithm known.

So practice picks an extreme. Estimate it from a single forward pass, which costs one evaluation but, as we show, corresponds to a sampler that can only represent **product measures**. Or set $K = L$ and reveal one position per step, which is exact but costs $L$ evaluations per sequence — out of reach at the lengths fine-tuning needs. What lies between had been neither implemented nor analysed.

## Train on the process the model actually runs

A generation run is specified by a **decoding schedule**: an ordered partition $\mathsf{B} = (B_1, \dots, B_K)$ of the $L$ positions, where step $j$ reveals the positions in $B_j$ together, conditioned on everything revealed before. Revealing a set in one pass means drawing its tokens *independently*, because one forward pass produces one distribution per position and cannot express how those positions covary.

Fix $\mathsf{B}$ and each sequence has exactly **one** trajectory, so its probability is an exact product of $K$ computable factors and the sum above never arises. $K$ becomes a dial the practitioner sets.

![Three decoding schedules for a masked diffusion model](assets/img/posts/decoding-schedules.svg)
*Figure 1. The same model reaches the same sequence through decoding graphs costing one, $K$, or $L$ network evaluations. The right-hand column is the price each one pays, which the next section makes precise.*

A two-step schedule therefore costs what a single-pass estimator costs, up to one evaluation shared across the batch, while its decoding family is strictly larger.

## A price for every schedule

Here is the main result. For any full-support target and any schedule, the lowest forward divergence attainable is

$$
\Delta(\mathsf{B}) \;=\; \min_{p \in \mathcal{F}(\mathsf{B})} \mathrm{KL}(\pi^\star \| p) \;=\; \sum_{j=1}^{K} \mathbb{E}_{o_{B_{<j}} \sim \pi^\star}\big[\mathrm{TC}_{\pi^\star}(o_{B_j} \mid o_{B_{<j}})\big],
$$

the **conditional total correlation within each step, summed over steps**. In words: the dependence the target creates *inside* a decoding step, which a step drawing its positions independently cannot express.

Four things make this useful.

1. It is computable from the target **before training**.
2. It is zero for single-position steps, for every reward; it equals the target's total dependence at $K=1$; and splitting a step never increases it.
3. Where $\Delta(\mathsf{B}) = 0$ it certifies that the target is *representable*, and hence that the global optimum is exactly $\pi^\star$ for **any** training divergence, not only the forward KL we used to derive it.
4. Where $\Delta(\mathsf{B}) > 0$ it is a forward-KL lower bound and **not** a prediction of what a reverse-type objective attains — and we are explicit about that rather than quietly conflating the two. In a sweep of 140 targets with a positive ceiling, the forward ceiling exceeds the reverse in 83 cases and the reverse exceeds the forward in 57.

Point 4 is why every prediction involving a positive ceiling is registered as a *rank* prediction, tested by Spearman correlation across schedules. Reporting $\Delta$ as a predicted divergence would be wrong in a direction that happens to flatter the method.

## Grouping beats counting

More steps are never worse — but that says nothing about how to spend a fixed budget. The intuitive rule is to read off the reward's dependency graph and fill each step with positions that are mutually *non-adjacent* in it. **That is the wrong test.**

Take a three-position target whose dependency graph is the path $1 - 2 - 3$, so positions 1 and 3 are non-adjacent. Two schedules use two steps and the same step sizes, differing only in order:

- $(\{1,3\}, \{2\})$ — the "non-adjacent" rule — has $\Delta > 0$ generically, because once position 2 has been marginalised out, 1 and 3 are dependent.
- $(\{2\}, \{1,3\})$ has $\Delta = 0$, because revealing 2 first renders 1 and 3 conditionally independent.

The right principle is an **elimination order**: reveal a *separating* set early, and what it separates may then be revealed together.

![Grouping versus splitting, and the separator-first schedule](assets/img/posts/separator-schedule.svg)
*Figure 2. Top: at identical $K$ and identical block sizes, grouping coupled positions traps their dependence while splitting them does not. Bottom: revealing separators first gives exact sampling in $O(\log L)$ steps on chain-structured targets, where grouping by non-adjacency gives no guarantee at all.*

### Tolerating a wrong graph

Real targets are not exactly Markov with respect to a known graph. A transformer reference on SELFIES is dense; RNA rewards come from a *global* folding algorithm, so "base pairs are edges and junctions are separators" is a hypothesis about the reward, not a property of it.

So we prove the robust form. A separator schedule read off **any** graph $G$ costs at most

$$
\Delta(\mathsf{B}_G) \;\le\; \varepsilon_G \;:=\; \min_{\pi \in \mathcal{M}(G)} \mathrm{KL}(\pi^\star \| \pi),
$$

the information the target loses when projected onto $G$. The structural assumption thereby becomes a *measurable quantity* instead of a precondition: $\varepsilon_G$ is estimable, a graph with small $\varepsilon_G$ certifies its own schedule, and the construction degrades gracefully instead of simply failing. Enumerated checks show the bound is in fact conservative — $\mathcal{F}(\mathsf{B}_G)$ is typically strictly larger than $\mathcal{M}(G)$, so the schedule often does better than its own certificate promises.

## Two things that bit us in implementation

**The reference must not depend on the schedule.** The natural implementation — score the frozen pre-trained network on the same graph the policy uses — is incorrect, and it invalidates the whole comparison. The trajectory-balance fixed point then depends on $\mathsf{B}$, so two schedules optimise towards two *different targets* and any comparison across $K$ confounds the schedule with the target. Worse, at zero reward the ceiling collapses to zero for every schedule, so the diagnostic carries no information. This is the one implementation detail that can manufacture the paper's own result, which is why an ablation measures it before any schedule comparison is read.

**The learned normaliser is a liability.** $\log Z_\theta$ must travel a range of order $L\log|\mathcal{V}|$ while the policy's outputs move by $O(1)$, so the two heads are badly scaled relative to one another. In a pilot, convergence was *bimodal* across seeds: at a sharp temperature one seed in six moved $\log Z_\theta$ to its correct scale and solved the target, while five stalled near initialisation and never left the near-uniform basin. The fix is to eliminate the parameter rather than tune it — minimising over $\log Z_\theta$ in closed form leaves a log-variance objective with no normaliser. The subtlety is that the segment losses training the state flow must then take the *variance* of each residual rather than its square, or $\log Z_\theta$ walks straight back in through $\Phi(s_0)$.

A small consequence worth stating: these losses need residuals to be **constant**, not zero. A residual that is constant and non-zero already pins the target; the constant merely records the mismatch between $\log Z_\theta$ and $\log Z$.

## Credit across steps

A schedule with $K > 1$ raises a question a single step does not: when a sequence earns its reward, how much is due to the positions revealed at step $j$? Using a learned state flow as a potential gives an exact per-step decomposition that leaves the target fixed, and the variance identity

$$
\operatorname{Var}(\delta_{0:K}) \;=\; \sum_{j=1}^{K} \operatorname{Var}(a_j)\,\big(1 + (K-1)\bar\rho_K\big)
$$

names the quantity that governs how much short segments buy: the **step-credit correlation** $\bar\rho_K$. It is estimated from the same batch that computes the loss, needs no extra network evaluations, and predicts when a segment weighting will help — so we report it against $K$ as a diagnostic rather than treating the weighting as a hyperparameter to be swept blindly.

## Reach, and where it stops

The ceiling is not specific to our objective. It lower-bounds **any monotone sampler** that writes each coordinate once and emits a block in parallel, whatever generator, path or objective produced its kernels — which covers discrete flow matching and $\tau$-leaping on absorbing chains. Randomised schedules are bounded instead by a weaker convex-hull quantity.

Two families fall outside, and we say so rather than stretching the argument:

- **Remasking and non-absorbing samplers** overwrite coordinates, so their terminal law is a marginal of a process on a larger state space and need not lie in the family at all.
- **Prefix-adaptive decoders**, which choose the next block from what has already been revealed — confidence- and entropy-based decoding, i.e. common practice — are also not covered. Conditioning on the realised schedule does not reduce them to the fixed case, because the event that a given schedule was realised is generally not a product set.

That second gap is real. It is also why the evaluation includes a remasking method deliberately as a boundary case: if it beats a zero-ceiling schedule at matched evaluations, that is evidence for remasking and against the sufficiency of monotone decoding, and we would report it as such.

## What I take from it

Three sentences:

1. How many positions you reveal at once has a price, and the price is the target's within-step dependence — computable before training rather than discovered after it.
2. *Which* positions share a step matters as much as how many steps there are, and the obvious rule for choosing them is the wrong one.
3. The structural assumption that makes the good schedules work can be replaced by a number you can measure, which is what I expect to make this survive contact with targets that are not graphical.

*Questions and corrections welcome by [email](mailto:nadhir.hassen@adelaide.edu.au).*
