---
title: "Platonic World Models for Biology: One Latent Space, Five Design Tasks"
date: "2026-12-08"
tags: ["Research", "In progress"]
summary: "Every frozen biological foundation encoder imposes an exact ceiling on how well anything built on top of it can be aligned. This project proves that ceiling, proves it is attainable, and shows that cross-modal transfer then collapses to a single closed-form linear map fitted on about ten paired examples."
---

# Platonic World Models for Biology

> **Status: in progress (December 2026), manuscript in preparation.** This post states the argument and the three results it rests on. No experimental result is reported yet.

Biological design has acquired a set of very good frozen encoders. ESM-2 reads protein sequence, Boltz-2 reads structure and predicts binding, scGPT reads single-cell transcriptomes. Everyone building a generative loop on top of them does roughly the same thing: take the frozen embeddings, train a head, hope the head keeps what the downstream task needs.

That hope has a precise upper limit, and this project is about computing it.

## The limit a frozen encoder imposes

The standard framing of a world model over a frozen anchor treats the encoder as a free input and the head as the object of study — more capacity, better objective, more data. But a frozen encoder is not a free input. It has a spectrum, and that spectrum decides how many directions of variation a downstream objective can hold it responsible for.

Past some index, the anchor's eigendirections carry variation that is numerically present and informationally inert: aligning to them regresses onto noise the encoder was never trained to resolve. That index is the quantity I call the **spectral alignment ceiling** $k_p$.

![The spectral alignment ceiling of a frozen biological anchor](assets/img/posts/platonic-ceiling.svg)
*Figure 1. (a) The anchor's own spectrum caps what any head built on it can align; directions past the ceiling carry no signal the frozen encoder can be held responsible for. (b) A Platonic Flow Kernel attains that cap, and each modality enters the shared space through one closed-form linear map.*

## Three results

**1. The ceiling is exact, and it belongs to the encoder.** Any frozen biological foundation encoder imposes an *exact* spectral alignment ceiling $k_p$ on the alignment achievable by any model built on top of it. This is not a bound with slack to be tightened by better engineering. It is a property of the anchor, computable from the anchor, and it tells you before you train anything how much of your representational budget is real.

The practical consequence is unfamiliar and useful: a disappointing world model over a frozen encoder may be at its ceiling rather than under-trained, and those two diagnoses call for opposite responses. Right now the field has no way to tell them apart, so it defaults to the one that recommends more compute.

**2. The ceiling is attainable, constructively.** Every anchor admits a **Platonic Flow Kernel** that attains $k_p$. The ceiling is therefore not a pessimistic artefact of a loose analysis — it is tight, and there is a construction that meets it. That turns $k_p$ from a cautionary number into a design target: you can ask of a representation not "is it good?" but "how far below its own ceiling is it, and why?"

The name is a deliberate nod to the Platonic representation hypothesis — that models trained on different views of the same reality converge on a shared statistical structure. What is new here is not the observation of convergence but a *constructive* object that attains the implied limit, plus a number saying how much of it any given encoder can actually express.

**3. Cross-modal alignment is one linear map, fitted on about ten examples.** Once two modalities are each aligned to their own Platonic Flow Kernel, aligning them to *each other* reduces to a single closed-form linear map. Not a trained adapter; not a contrastive objective over paired corpora. A closed form, fitted on roughly **ten paired examples**.

If that holds up, it matters more than the ceiling does. Paired biological data is the binding constraint on every multimodal design project I know of — paired structure and activity, paired perturbation and phenotype, paired sequence and resistance. Ten examples is the difference between "we would need a paired dataset" and "we have one in a spreadsheet."

## Five tasks in one latent space

The reason to want the above is that it makes five design tasks instances of one problem rather than five separate pipelines, each with its own encoder, its own surrogate and its own sampler:

1. **Small-molecule design** against a structural target.
2. **Peptide design**, where the useful constraints are cyclic and the reward is a potency assay.
3. **RNA design**, where the reward comes from a global folding algorithm rather than a local score.
4. **Cell perturbation modelling**, where the state is a transcriptome and the action is an intervention.
5. **Resistance prediction**, which is the same geometry read in the adversarial direction.

A generative flow network samples in all five from the same latent space, in proportion to a reward, with the anchor supplying the geometry and the Platonic Flow Kernel supplying the alignment target. That is the claim worth testing, and it is the one a single latent space makes falsifiable: if the five tasks really do share a geometry, a sampler tuned on one should transfer to another through nothing more than the closed-form map.

## Relation to the rest of the programme

[Kernel-Specified World Models](post.html?post=kernel-specified-world-models) argues that a latent geometry should be *specified* rather than inherited from a self-supervised objective, and supplies the specification as a biochemical teacher kernel. [The synthetic-gate results](post.html?post=specwm-synthetic-gate) bear the representational half of that out and refute the spectral mechanism I had proposed for it — leaving an effect that is robust, reproducible and unexplained.

This project is the attempt to explain it from the other end. Instead of asking what a kernel does to a representation inside a loop, it asks what the *anchor* permits in the first place, and derives the alignment target from that. Whether the answer recovers the measured behaviour of SpecWM-GFN is the first thing I want to know, and it is a sharper test than a fresh benchmark would be, because the measurements already exist and were registered before this account did.

*Thoughts and objections welcome by [email](mailto:nadhir.hassen@adelaide.edu.au).*
