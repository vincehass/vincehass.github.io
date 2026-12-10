---
title: "Masked States as a Graph: Credit Assignment for Masked Diffusion"
date: "2026-11-20"
tags: ["Research", "Tutorials", "In progress"]
summary: "Masked diffusion models can be read as a walk on a DAG of partially masked states. This post shows how that view connects them to GFlowNets, why trajectory balance helps with credit assignment, and where abstract planning over a hierarchy of masked states fits in."
---

# Masked States as a Graph: Credit Assignment for Masked Diffusion

Masked diffusion models generate a discrete object, such as a molecule, an RNA sequence or a block of text, by starting from a fully masked state and repeatedly *unmasking* positions. Most presentations treat this as a denoising process. In this post I take a different view: **the unmasking process is a walk on a directed acyclic graph (DAG) of partial objects**, and a lot of useful machinery follows from that one observation.

## The masked-state view

Let $x \in \mathcal{V}^L$ be a complete object of length $L$ over a vocabulary $\mathcal{V}$. A *masked state* $s$ replaces some positions of $x$ with a special token $\texttt{[M]}$. Unmasking one or more positions moves us from $s$ to a child state $s'$, and every path ends at a complete object.

![A masked diffusion trajectory as a path on a DAG of partially masked states](assets/img/posts/masked-dag.svg)
*Figure 1. Every generation is a path from the fully masked state $s_0$ to a complete object $x$. Many paths reach the same $x$.*

### States, actions and trajectories

- **States** are partially masked objects; the initial state $s_0$ is fully masked.
- **Actions** choose *which* positions to reveal and *what* to write there.
- **Trajectories** $\tau = (s_0 \to s_1 \to \dots \to s_n = x)$ are complete generation orders.

Because many orders reach the same $x$, the probability of sampling $x$ is a *sum over paths*. That is exactly the setting generative flow networks were designed for.

### Block structure

Unmasking one token at a time gives very long trajectories. Grouping positions into blocks shortens them, and turns the state space into a coarser **block graph**:

```python
import torch

def unmask_block(model, state, block_idx):
    """Reveal all positions in one block, conditioned on the current partial state."""
    logits = model(state.tokens, mask=state.mask)          # (L, |V|)
    block = state.blocks[block_idx]                        # positions in this block
    dist = torch.distributions.Categorical(logits=logits[block])
    values = dist.sample()
    new_state = state.clone()
    new_state.tokens[block] = values
    new_state.mask[block] = False
    return new_state, dist.log_prob(values).sum()
```

The coarse graph keeps fine-grained decisions available *inside* each block, while credit is assigned *between* blocks.

## Why credit assignment matters

In molecule design or drug-resistance modelling the reward $R(x)$ is only available for complete objects. The sampler must work out which early unmasking decisions led to high-reward outcomes, which is a credit-assignment problem over the whole trajectory.

### Trajectory balance

GFlowNets learn a forward policy $P_F$, a backward policy $P_B$ and a scalar $Z_\theta$ so that terminal states are sampled with probability proportional to reward. The **trajectory balance** objective enforces this one trajectory at a time:

$$
\mathcal{L}_{\mathrm{TB}}(\tau) = \left( \log Z_\theta + \sum_{t=0}^{n-1} \log P_F(s_{t+1} \mid s_t) - \log R(x) - \sum_{t=0}^{n-1} \log P_B(s_t \mid s_{t+1}) \right)^2 .
$$

When $\mathcal{L}_{\mathrm{TB}} = 0$ for every trajectory, the marginal probability of sampling $x$ is $R(x) / Z$.

### The backward policy

For masked diffusion, the backward policy has a natural choice: *re-mask* a uniformly random revealed block. This makes $P_B$ fixed and cheap, so the learning signal concentrates on $P_F$, which is the denoiser we actually want to train.

## Multi-step and hierarchical objectives

Trajectory balance looks at the whole path, which gives unbiased but high-variance gradients on long trajectories. Two extensions trade bias for variance:

| Objective | Unit of credit | Variance | Needs a learned flow? |
|---|---|---|---|
| Detailed balance | one transition | low | yes |
| Trajectory balance | whole path | high | no (only $Z_\theta$) |
| Multi-step TB | $K$-block sub-path | medium | at sub-path endpoints |

Multi-step trajectory balance applies the balance condition to sub-trajectories of $K$ blocks — the version I work on is written up in [Trajectory Balance on the Unmasking DAG](post.html?post=multi-step-diffusion-gflownets).

### Abstract planning over the hierarchy

Planning over a *hierarchy* of masked states goes one step further, and this is the project that currently sits on this picture.

The idea is to stop treating value estimation as something that happens on complete objects. Define a coarse level of the masked-state hierarchy — in molecule generation, a scaffold, or more generally a commitment about which region of the DAG a trajectory will live in — and learn a value estimate *there*. The coarse level then decides which region to enter; a fine level fills it in by fragment assembly. Credit is assigned in two places with different units: between abstractions, and within one.

Two things make this worth separating from plain multi-step credit:

- **The abstraction is a state, not a horizon.** Multi-step trajectory balance coarsens *time* — it groups $K$ transitions. A hierarchy coarsens *the state space*, so two trajectories that will end up in chemically different places are distinguished early, which is exactly when a sampler can still act on the distinction.
- **Value on abstract states is cheap and reusable.** An estimate attached to a scaffold is amortised over every molecule built on it, which is the regime where a learned value function pays for itself.

This is work in progress (opened August 2026, manuscript in preparation), and the honest status is that the construction is clear and the empirical question — whether coarse value estimates transfer across the fine level well enough to beat a flat sampler at matched evaluations — is open.

> The broader hope is that the same structure, a DAG of partial states with credit assigned along it, will make long-context credit assignment tractable in language models and other dynamical systems.

## Takeaways

1. A masked diffusion sampler is a policy on a DAG of partially masked states.
2. Viewing it that way lets us train it with GFlowNet objectives such as trajectory balance.
3. Block graphs and multi-step objectives control the bias–variance trade-off of credit assignment.
4. Coarsening the *state space* rather than the horizon gives a second, complementary place to assign credit — which is what abstract planning over a hierarchy of masked states is after.

*Thanks for reading! Questions and comments are welcome by [email](mailto:nadhir.hassen@adelaide.edu.au).*
