# Optimization for Machine Learning Systems group

At the University of Basel, the OMLS group studies how deep neural networks learn. Led by Aurelien Lucchi, we design optimization methods for training them more efficiently.

[Publications](https://omls.unibas.ch/publications/) [Join the group](https://omls.unibas.ch/openings/)

## Our research

### How optimizers behave

We model optimizers such as SGD and Adam as stochastic differential equations to understand their behaviour: why Adam outperforms SGD on some problems, why warm-up helps, what happens at the edge of stability and how hyperparameters should scale. We use these insights to design better step sizes and update rules.

[Aurelien Lucchi](https://omls.unibas.ch/team/aurelien-lucchi/) [Rustem Islamov](https://omls.unibas.ch/team/rustem-islamov/) [Enea Monzio Compagnoni](https://omls.unibas.ch/team/enea-monzio-compagnoni/) [Foivos Alimisis](https://omls.unibas.ch/team/foivos-alimisis/) [Timur Kharisov](https://omls.unibas.ch/team/timur-kharisov/) [Jim Zhao](https://omls.unibas.ch/team/jim-zhao/)

### Theory of deep learning

We study the loss landscapes of neural networks and how the optimizer shapes the solution it finds: curvature and conditioning during training, the geometry of learned features and the emergence of neural collapse, and the learning curves of kernel methods.

[Aurelien Lucchi](https://omls.unibas.ch/team/aurelien-lucchi/) [Jim Zhao](https://omls.unibas.ch/team/jim-zhao/) [Tin Sum Cheng](https://omls.unibas.ch/team/tin-sum-cheng/) [Rustem Islamov](https://omls.unibas.ch/team/rustem-islamov/) [Navish Kumar](https://omls.unibas.ch/team/navish-kumar/)

### Distributed and private training

We design distributed and federated optimization methods with provable guarantees under gradient compression, slow or Byzantine workers, and differential privacy.

[Rustem Islamov](https://omls.unibas.ch/team/rustem-islamov/) [Enea Monzio Compagnoni](https://omls.unibas.ch/team/enea-monzio-compagnoni/) [Aurelien Lucchi](https://omls.unibas.ch/team/aurelien-lucchi/)

### Post-training and reasoning

We use reinforcement learning to post-train large language models for reasoning across many tasks, training them on problems at the edge of what they can already solve. We also study whether coding agents can debug neural networks by editing their weights directly.

[Robin Faro](https://omls.unibas.ch/team/robin-faro/) [Antonio Lopardo](https://omls.unibas.ch/team/antonio-lopardo/) [Aurelien Lucchi](https://omls.unibas.ch/team/aurelien-lucchi/)

### Diffusion and state space models

We study diffusion language models, which generate a whole sequence in parallel instead of one token at a time, and state space models, whose cost grows linearly with sequence length.

[Aurelien Lucchi](https://omls.unibas.ch/team/aurelien-lucchi/) [Nadezhda Ilieva](https://omls.unibas.ch/team/nadezhda-ilieva/) [Robin Faro](https://omls.unibas.ch/team/robin-faro/)

### Quantum machine learning

With IBM Research Zurich, we study when quantum models can be trained, whether they can be simulated classically, and how to improve their exploration of parameter space.

[Francesco Scala](https://omls.unibas.ch/team/francesco-scala/) [Sabri Meyer](https://omls.unibas.ch/team/sabri-meyer/) [Aurelien Lucchi](https://omls.unibas.ch/team/aurelien-lucchi/)

## Recent publications

[All publications](https://omls.unibas.ch/publications/)

Model release · Diffusion models, LLMs

### [Basil 1B: Building a Reasoning Diffusion Language Model with Resource-Efficient Training](https://omls.unibas.ch/publications/#paper-basil)

Andrea Miele, Robin Faro, Riccardo Tripodi, Kimon Protopapas, Aurelien Lucchi, Ilija Bogunovic

[Website](https://basil.rhinelab.ai) [Weights](https://huggingface.co/collections/Rhine-AI/basil) [Code](https://github.com/Rhine-AI-Lab/basil)

Technical report · LLMs

### [Bench the Weights: Can AI Agents Debug Neural Networks?](https://omls.unibas.ch/publications/#paper-2611-37936)

Robin Faro*, Antonio Lopardo*, Andrea Miele*, Aurelien Lucchi, Ilija Bogunovic

[arXiv](https://arxiv.org/abs/2611.37936) [Blog](https://rhinelab.ai/blog/bench-the-weights/) [Leaderboard](https://benchtheweights.com) [Code](https://github.com/Rhine-AI-Lab/BenchTheWeights)

Preprint · Reinforcement learning, LLMs

### [Frontier Learning: Training LLM Reasoners at the Edge of Capability](https://omls.unibas.ch/publications/#paper-2609-35426)

Robin Faro, Shyam Sundhar Ramesh, Ilija Bogunovic, Aurelien Lucchi

[arXiv](https://arxiv.org/abs/2609.35426)

NeurIPS 2026 BeNTo Workshop Oral · Diffusion models, LLMs

### [Loopholing All the Way: Language Modeling with pure Self-Conditioning](https://omls.unibas.ch/publications/#paper-2610-30068)

Adrien Deschenaux*, Nadezhda Ilieva*, Justin Deschenaux*, Manuel Madeira, Dorina Thanou, Aurelien Lucchi, Antonio Orvieto, Caglar Gulcehre, Pascal Frossard

[arXiv](https://arxiv.org/pdf/2610.30068) [Workshop](https://bento-neurips.github.io/#home)

## Recent news

[News archive](https://omls.unibas.ch/news/)

Publications

### Basil 1B: a diffusion language model for reasoning

Robin and Aurelien, with Andrea Miele, Riccardo Tripodi, Kimon Protopapas and Ilija Bogunovic of the Rhine AI Lab, released Basil 1B, a 1-billion-parameter diffusion language model for reasoning trained from scratch on 89 billion tokens. It averages 51% on GSM8K, MATH-500, MBPP and HumanEval, level with Gemma-3-1B, and generates 1,185 tokens per second on one H200.

[Website](https://basil.rhinelab.ai) [Weights](https://huggingface.co/collections/Rhine-AI/basil) [Code](https://github.com/Rhine-AI-Lab/basil)

Publications

### Bench the Weights: can AI agents debug neural networks?

Robin, Antonio and Aurelien, with Andrea Miele and Ilija Bogunovic of the Rhine AI Lab, released a benchmark that tests whether coding agents can find and undo hidden edits to the weights of 42 pretrained networks.

[arXiv](https://arxiv.org/abs/2611.37936) [Blog](https://rhinelab.ai/blog/bench-the-weights/) [Leaderboard](https://benchtheweights.com) [Code](https://github.com/Rhine-AI-Lab/BenchTheWeights)

People

### Jan Schmelzer joined as a PhD student

[LinkedIn](https://de.linkedin.com/in/jan-schmelzer-244831109)

People

### Enea Monzio Compagnoni graduated from the group with distinction

### Interested in working with us?

[View openings](https://omls.unibas.ch/openings/)

[Source](https://omls.unibas.ch/)
