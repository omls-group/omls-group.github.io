// Build-time content and rendering only. Pages load site.js for interactive controls.
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const OR = id => ({ l: "OpenReview", u: "https://openreview.net/forum?id=" + id });
  const AX = u => ({ l: "arXiv", u });

  /* ---------- Publications (source: group Publications page) ---------- */
  /* tags: topics from TOPICS below; they appear on the paper cards and filter the Publications page */
  const PUBS = [
    // 2026
    { y: 2026, v: "Model release", th: "thumbs/basil.jpg", tags: ["Diffusion models", "LLMs"], t: "Basil 1B: Building a Reasoning Diffusion Language Model with Resource-Efficient Training", a: "Andrea Miele, Robin Faro, Riccardo Tripodi, Kimon Protopapas, Aurelien Lucchi, Ilija Bogunovic", k: [{ l: "Website", u: "https://basil.rhinelab.ai" }, { l: "Weights", u: "https://huggingface.co/collections/Rhine-AI/basil" }, { l: "Code", u: "https://github.com/Rhine-AI-Lab/basil" }] },
    { y: 2026, v: "Technical report", tags: ["LLMs"], t: "Bench the Weights: Can AI Agents Debug Neural Networks?", a: "Robin Faro*, Antonio Lopardo*, Andrea Miele*, Aurelien Lucchi, Ilija Bogunovic", k: [AX("https://arxiv.org/abs/2611.37936"), { l: "Blog", u: "https://rhinelab.ai/blog/bench-the-weights/" }, { l: "Leaderboard", u: "https://benchtheweights.com" }, { l: "Code", u: "https://github.com/Rhine-AI-Lab/BenchTheWeights" }] },
    { y: 2026, v: "", tags: ["Reinforcement learning", "LLMs"], t: "Frontier Learning: Training LLM Reasoners at the Edge of Capability", a: "Robin Faro, Shyam Sundhar Ramesh, Ilija Bogunovic, Aurelien Lucchi", k: [AX("https://arxiv.org/abs/2609.35426")] },
    { y: 2026, v: "NeurIPS 2026 BeNTo Workshop", oral: true, tags: ["Diffusion models", "LLMs"], t: "Loopholing All the Way: Language Modeling with pure Self-Conditioning", a: "Adrien Deschenaux*, Nadezhda Ilieva*, Justin Deschenaux*, Manuel Madeira, Dorina Thanou, Aurelien Lucchi, Antonio Orvieto, Caglar Gulcehre, Pascal Frossard", k: [AX("https://arxiv.org/pdf/2610.30068"), { l: "Workshop", u: "https://bento-neurips.github.io/#home" }] },
    { y: 2026, v: "", tags: ["Quantum ML", "Generalization"], t: "Shaping double descent in quantum extreme learning through model design", a: "Sabri Meyer, Ege Yilmaz, Aurelien Lucchi, Francesco Tacchino, Francesco Scala", k: [AX("https://arxiv.org/abs/2610.06581")] },
    { y: 2026, v: "NeurIPS 2026", tags: ["Distributed optimization"], t: "What's in a Smoothness Constant? Tighter Rates for Local SGD with Bounded Second-order Heterogeneity", a: "Kumar Kshitij Patel*, Rustem Islamov*, Sebastian Stich, Aurelien Lucchi, Lingxiao Wang", k: [AX("https://arxiv.org/pdf/2607.14731"), OR("u0RipLyQNB")] },
    { y: 2026, v: "NeurIPS 2026", tags: ["Adaptive methods", "Training dynamics"], t: "Beyond a Single Explanation of the Adam-SGD Gap", a: "Chenxiang Zhang*, Rustem Islamov*, Enea Monzio Compagnoni, Jun Pang, Aurelien Lucchi, Antonio Orvieto", k: [AX("https://arxiv.org/pdf/2606.14259"), OR("gs38iA3FeE")] },
    { y: 2026, v: "Quantum Science and Technology", tags: ["Quantum ML", "Generalization"], t: "Noise-induced equalization in quantum learning models", a: "Francesco Scala, Giacomo Guarnieri, Aurelien Lucchi", k: [AX("https://arxiv.org/abs/2511.09428"), { l: "Journal", u: "https://doi.org/10.1088/2058-9565/ae9265" }] },
    { y: 2026, v: "Physical Review Research", tags: ["Quantum ML", "Training dynamics"], t: "Gradient scalability and Taylor surrogation of quantum cost landscapes", a: "Sabri Meyer, Francesco Scala, Francesco Tacchino, Aurelien Lucchi", k: [AX("https://arxiv.org/abs/2507.06344"), { l: "Journal", u: "https://doi.org/10.1103/l9bp-dccf" }] },
    { y: 2026, v: "ICML 2026", tags: ["SDEs", "Adaptive methods", "Compression"], t: "On the Interaction of Batch Noise, Adaptivity, and Compression, under (L_0, L_1)-Smoothness: An SDE Approach", a: "Enea Monzio Compagnoni, Rustem Islamov, Frank Norbert Proske, Eduard Gorbunov, Aurelien Lucchi, Antonio Orvieto", k: [AX("https://arxiv.org/pdf/2506.00181"), OR("Pmsc4yytlf")] },
    { y: 2026, v: "ICML 2026", tags: ["Reinforcement learning", "LLMs"], t: "Multi-Task GRPO: Reliable LLM Reasoning Across Tasks", a: "Shyam Sundhar Ramesh, Xiaotong Ji, Matthieu Zimmer, Sangwoong Yoon, Zhiyong Wang, Haitham Bou Ammar, Aurelien Lucchi, Ilija Bogunovic", k: [AX("https://arxiv.org/abs/2602.05547"), OR("zA3KhRZ9A5"), { l: "Code", u: "https://github.com/rsshyam/MT-GRPO" }] },
    { y: 2026, v: "UAI 2026", tags: ["Distributed optimization", "Privacy"], t: "Byzantine-Robust and Differentially Private Federated Optimization under Weaker Assumptions", a: "Rustem Islamov, Grigory Malinovsky, Alexander Gaponov, Aurelien Lucchi, Peter Richtárik, Eduard Gorbunov", k: [AX("https://arxiv.org/abs/2603.23472"), OR("pEUxsRj5F4")] },
    { y: 2026, v: "ICML 2026", tags: ["Training dynamics"], t: "On the Role of Batch Size in Stochastic Conditional Gradient Methods", a: "Rustem Islamov, Roman Machacek, Aurelien Lucchi, Antony Silveti-Falls, Eduard Gorbunov, Volkan Cevher", k: [AX("https://arxiv.org/abs/2603.21191"), OR("yTFTLj7MoN")] },
    { y: 2026, v: "ICML 2026", oral: true, tags: ["Training dynamics"], t: "Non-Euclidean Gradient Descent Operates at the Edge of Stability", a: "Rustem Islamov, Michael Crawshaw, Jeremy Cohen, Robert Gower", k: [AX("https://arxiv.org/abs/2603.05002"), OR("v0STwakyk5")] },
    { y: 2026, v: "ICLR 2026", tags: ["Training dynamics", "Adaptive methods"], t: "Optimizer choice matters for the emergence of Neural Collapse", a: "Jim Zhao, Tin Sum Cheng, Wojciech Masarczyk, Aurelien Lucchi", k: [AX("https://arxiv.org/abs/2602.16642"), OR("9EPYWJrib1")] },
    // 2025
    { y: 2025, v: "ICML 2026", tags: ["Training dynamics"], t: "Why Do We Need Warm-up? A Theoretical Perspective", a: "Foivos Alimisis*, Rustem Islamov*, Aurelien Lucchi", k: [AX("https://arxiv.org/abs/2510.03164"), OR("a6fo32UnpU")] },
    { y: 2025, v: "ICLR 2026", tags: ["SDEs", "Adaptive methods", "Privacy"], t: "Adaptive Methods Are Preferable in High Privacy Settings: An SDE Perspective", a: "Enea Monzio Compagnoni, Alessandro Stanghellini, Rustem Islamov, Aurelien Lucchi, Anastasia Koloskova", k: [AX("https://arxiv.org/abs/2603.03226"), OR("hSpA4DAoMk")] },
    { y: 2025, v: "", tags: ["Generalization", "LLMs"], t: "Sharp Generalization Bounds for Foundation Models with Asymmetric Randomized Low-Rank Adapters", a: "Anastasis Kratsios, Tin Sum Cheng, Aurelien Lucchi, Haitz Sáez de Ocáriz Borde", k: [AX("https://arxiv.org/abs/2506.14530")] },
    { y: 2025, v: "", tags: ["Generalization"], t: "Beyond Universal Approximation Theorems: Algorithmic Uniform Approximation by Neural Networks Trained with Noisy Data", a: "Anastasis Kratsios, Tin Sum Cheng, Daniel Roy", k: [AX("https://arxiv.org/abs/2509.00924")] },
    { y: 2025, v: "NeurIPS 2025", tags: ["Adaptive methods"], t: "Enhancing Optimizer Stability: Momentum Adaptation of the NGN Step-size", a: "Rustem Islamov, Niccolò Ajroldi, Antonio Orvieto, Aurelien Lucchi", k: [AX("https://arxiv.org/abs/2508.15071"), { l: "Publication page", u: "https://rustem-islamov.github.io/publication/25_ngnm/" }] },
    { y: 2025, v: "", tags: ["Distributed optimization", "Compression", "Privacy"], t: "Double Momentum and Error Feedback for Clipping with Fast Rates and Differential Privacy", a: "Rustem Islamov, Samuel Horvàth, Aurelien Lucchi, Peter Richtàrik, Eduard Gorbunov", k: [AX("https://arxiv.org/abs/2502.11682"), { l: "Project page", u: "https://rustem-islamov.github.io/publication/25_clip21m/" }] },
    { y: 2025, v: "ICML 2025", tags: ["Compression", "Distributed optimization"], t: "Safe-EF: Error Feedback for Nonsmooth Constrained Optimization", a: "Rustem Islamov, Yarden As, Ilyas Fatkhullin", k: [AX("https://arxiv.org/abs/2505.06053"), OR("9D5aM5LQ3Y")] },
    { y: 2025, v: "ICML 2025 HiLD Workshop", tags: ["SDEs", "Adaptive methods", "Compression"], t: "On the Interaction of Noise, Compression Role, and Adaptivity under (L₀, L₁)-Smoothness: An SDE-based Approach", a: "Enea Monzio Compagnoni, Rustem Islamov, Antonio Orvieto, Eduard Gorbunov", k: [] },
    // 2024
    { y: 2024, v: "AISTATS 2025", oral: true, tags: ["SDEs", "Compression", "Distributed optimization"], t: "Unbiased and Sign Compression in Distributed Learning: Comparing Noise Resilience via SDEs", a: "Enea Monzio Compagnoni, Rustem Islamov, Frank Norbert Proske, Aurelien Lucchi", k: [AX("https://arxiv.org/abs/2502.17009"), OR("RRrftHtEfK")] },
    { y: 2024, v: "ICLR 2025", tags: ["SDEs", "Adaptive methods"], t: "Adaptive Methods through the Lens of SDEs: Theoretical Insights on the Role of Noise", a: "Enea Monzio Compagnoni, Tianlin Liu, Rustem Islamov, Frank Norbert Proske, Antonio Orvieto, Aurelien Lucchi", k: [AX("https://arxiv.org/abs/2411.15958"), OR("ww3CLRhF1v")] },
    { y: 2024, v: "NeurIPS 2024", tags: ["Loss landscapes"], t: "Loss Landscape Characterization of Neural Networks without Over-Parametrization", a: "Rustem Islamov, Niccolò Ajroldi, Antonio Orvieto, Aurelien Lucchi", k: [AX("https://arxiv.org/abs/2410.12455"), OR("h0a3p5WtXU")] },
    { y: 2024, v: "NeurIPS 2024", tags: ["Second-order methods", "Loss landscapes"], t: "Theoretical characterisation of the Gauss-Newton conditioning in Neural Networks", a: "Jim Zhao, Sidak Pal Singh, Aurelien Lucchi", k: [AX("https://arxiv.org/pdf/2411.02139"), OR("fpOnUMjLiO")] },
    { y: 2024, v: "NeurIPS 2024", tags: ["Kernel methods", "Generalization"], t: "A Comprehensive Analysis on the Learning Curve in Kernel Ridge Regression", a: "Tin Sum Cheng, Aurelien Lucchi, Anastasis Kratsios, David Belius", k: [AX("https://arxiv.org/abs/2410.17796"), OR("IMlDpZmLnL")] },
    { y: 2024, v: "AISTATS 2025", oral: true, tags: ["Second-order methods"], t: "Cubic regularized subspace Newton for non-convex optimization", a: "Jim Zhao, Aurelien Lucchi, Nikita Doikov", k: [AX("https://arxiv.org/abs/2406.16666"), OR("FI1Q9Bi4rH")] },
    { y: 2024, v: "ICLR 2025", tags: ["Distributed optimization", "Compression"], t: "Towards Faster Decentralized Stochastic Optimization with Communication Compression", a: "Rustem Islamov*, Yuan Gao*, Sebastian U Stich", k: [AX("https://arxiv.org/abs/2405.20114"), OR("CMMpcs9prj")] },
    { y: 2024, v: "AISTATS 2024", tags: ["SDEs"], t: "SDEs for Minimax Optimization", a: "Enea Monzio Compagnoni, Antonio Orvieto, Hans Kersting, Frank Proske, Aurelien Lucchi", k: [AX("https://arxiv.org/abs/2402.12508"), { l: "Proceedings", u: "https://proceedings.mlr.press/v238/monzio-compagnoni24a.html" }] },
    { y: 2024, v: "ICML 2024", tags: ["Kernel methods", "Generalization"], t: "Characterizing overfitting in kernel ridgeless regression through the eigenspectrum", a: "Tin Sum Cheng, Aurelien Lucchi, Anastasis Kratsios, David Belius", k: [AX("https://arxiv.org/abs/2402.01297"), OR("DRBgNQ2N7U")] },
    // 2023
    { y: 2023, v: "ICLR 2024", tags: ["Distributed optimization", "Compression"], t: "EControl: Fast Distributed Optimization with Compression and Error Control", a: "Yuan Gao*, Rustem Islamov*, Sebastian Stich", k: [AX("https://arxiv.org/abs/2311.05645"), OR("lsvlvWB9vz")] },
    { y: 2023, v: "AISTATS 2024", tags: ["Distributed optimization"], t: "AsGrad: A Sharp Unified Analysis of Asynchronous-SGD Algorithms", a: "Rustem Islamov, Mher Safaryan, Dan Alistarh", k: [AX("https://arxiv.org/abs/2310.20452"), { l: "Proceedings", u: "https://proceedings.mlr.press/v238/islamov24a.html" }] },
    { y: 2023, v: "NeurIPS 2023", tags: ["Kernel methods", "Generalization"], t: "A theoretical analysis of the test error of finite-rank kernel ridge regression", a: "Tin Sum Cheng, Aurelien Lucchi, Anastasis Kratsios, Ivan Dokmanić, David Belius", k: [AX("https://arxiv.org/abs/2310.00987"), { l: "NeurIPS", u: "https://proceedings.neurips.cc/paper_files/paper/2023/hash/0f580c1ace3b857a390575ca42de7938-Abstract-Conference.html" }] },
    { y: 2023, v: "ICML 2023", tags: ["SDEs", "Loss landscapes"], t: "An SDE for Modeling SAM: Theory and Insights", a: "Enea Monzio Compagnoni, Luca Biggio, Antonio Orvieto, Frank Norbert Proske, Hans Kersting, Aurelien Lucchi", k: [AX("https://arxiv.org/abs/2301.08203"), { l: "Proceedings", u: "https://proceedings.mlr.press/v202/monzio-compagnoni23a.html" }] }
  ];

  /* ---------- News (source: group News page) ---------- */
  const L = (l, u) => ({ l, u });
  const NEWS = [
    { y: 2026, k: "Publications", c: "#2563c9", t: "Basil 1B: a diffusion language model for reasoning", p: "Robin and Aurelien, with Andrea Miele, Riccardo Tripodi, Kimon Protopapas and Ilija Bogunovic of the Rhine AI Lab, released Basil 1B, a 1-billion-parameter diffusion language model for reasoning trained from scratch on 89 billion tokens. It averages 51% on GSM8K, MATH-500, MBPP and HumanEval, level with Gemma-3-1B, and generates 1,185 tokens per second on one H200.", links: [L("Website", "https://basil.rhinelab.ai"), L("Weights", "https://huggingface.co/collections/Rhine-AI/basil"), L("Code", "https://github.com/Rhine-AI-Lab/basil")] },
    { y: 2026, k: "Publications", c: "#2563c9", t: "Bench the Weights: can AI agents debug neural networks?", p: "Robin, Antonio and Aurelien, with Andrea Miele and Ilija Bogunovic of the Rhine AI Lab, released a benchmark that tests whether coding agents can find and undo hidden edits to the weights of 42 pretrained networks.", links: [L("arXiv", "https://arxiv.org/abs/2611.37936"), L("Blog", "https://rhinelab.ai/blog/bench-the-weights/"), L("Leaderboard", "https://benchtheweights.com"), L("Code", "https://github.com/Rhine-AI-Lab/BenchTheWeights")] },
    { y: 2026, k: "People", c: "#0e9a7f", t: "Jan Schmelzer joined as a PhD student", links: [L("LinkedIn", "https://de.linkedin.com/in/jan-schmelzer-244831109")] },
    { y: 2026, k: "People", c: "#0e9a7f", t: "Enea Monzio Compagnoni graduated from the group with distinction" },
    { y: 2026, k: "Publications", c: "#2563c9", t: "LAW selected for an oral at the BeNTo Workshop", p: "Loopholing All the Way: Language Modeling with pure Self-Conditioning, at NeurIPS 2026.", links: [L("arXiv", "https://arxiv.org/pdf/2610.30068"), L("Workshop", "https://bento-neurips.github.io/#home")] },
    { y: 2026, k: "Publications", c: "#2563c9", t: "Two NeurIPS 2026 papers accepted", items: ["Beyond a Single Explanation of the Adam-SGD Gap (Zhang, Islamov, Monzio Compagnoni, Pang, Lucchi, Orvieto)", "What's in a Smoothness Constant? Tighter Rates for Local SGD with Bounded Second-order Heterogeneity (Patel, Islamov, Stich, Lucchi, Wang)"] },
    { y: 2026, k: "People", c: "#0e9a7f", t: "Tin Sum became the group's first PhD graduate", p: "Congratulations, Tin Sum, and best wishes for their future career." },
    { y: 2026, k: "People", c: "#0e9a7f", t: "Antonio Lopardo joined as a PhD student", p: "Jointly supervised by Prof. Bogunovic." },
    { y: 2026, k: "Events", c: "#19a7c4", t: "The group co-organized the Swiss Optimization Symposium", p: "Held at Monte Verità.", links: [L("Program", "https://swiss-opt.github.io/program/")] },
    { y: 2026, k: "Events", c: "#19a7c4", t: "Enea, Foivos and Rustem attended ICML 2026 in Seoul", p: "They presented four group papers." },
    { y: 2026, k: "Events", c: "#19a7c4", t: "Rustem and Foivos attended SIAM OP26 in Edinburgh" },
    { y: 2026, k: "Publications", c: "#2563c9", t: "Five papers accepted to ICML 2026 in Seoul", p: "One was selected for an oral presentation.", items: ["On the Interaction of Batch Noise, Adaptivity, and Compression, under (L_0, L_1)-Smoothness: An SDE Approach", "Multi-Task GRPO: Reliable LLM Reasoning Across Tasks", "On the Role of Batch Size in Stochastic Conditional Gradient Methods", "Non-Euclidean Gradient Descent Operates at the Edge of Stability (oral)", "Why Do We Need Warm-up? A Theoretical Perspective"] },
    { y: 2026, k: "Publications", c: "#2563c9", t: "One paper accepted to UAI 2026 in Amsterdam", p: "Byzantine Robust and Differentially Private Federated Optimization under Weaker Assumptions." },
    { y: 2025, k: "People", c: "#0e9a7f", t: "Timur Kharisov joined as a new PhD student" },
    { y: 2025, k: "People", c: "#0e9a7f", t: "Vrund and Nadezhda joined as new PhD students" },
    { y: 2025, k: "Publications", c: "#2563c9", t: "One paper accepted to NeurIPS 2025", p: "Enhancing Optimizer Stability: Momentum Adaptation of The NGN Step-size.", links: [L("Publication page", "https://rustem-islamov.github.io/publication/25_ngnm/")] },
    { y: 2025, k: "People", c: "#0e9a7f", t: "Foivos Alimisis joined as a postdoctoral fellow", links: [L("Website", "https://sites.google.com/view/foivos-alimisis")] },
    { y: 2025, k: "Publications", c: "#2563c9", t: "One paper at the ICML 2025 HiLD Workshop", p: "On the Interaction of Noise, Compression Role, and Adaptivity under (L₀, L₁)-Smoothness: An SDE-based Approach." },
    { y: 2025, k: "Publications", c: "#2563c9", t: "Two papers accepted to ICLR 2025", items: ["Adaptive Methods through the Lens of SDEs: Theoretical Insights on the Role of Noise", "Towards Faster Decentralized Stochastic Optimization with Communication Compression"], links: [L("SDE paper", "https://rustem-islamov.github.io/publication/24_sde_adam/"), L("Compression paper", "https://rustem-islamov.github.io/publication/24_motef/")] },
    { y: 2025, k: "Publications", c: "#2563c9", t: "Two papers accepted to AISTATS 2025, both as orals", items: ["Unbiased and Sign Compression in Distributed Learning: Comparing Noise Resilience via SDEs", "Cubic regularized subspace Newton for non-convex optimization"] },
    { y: 2025, k: "People", c: "#0e9a7f", t: "January 2025: Francesco Scala joined as a postdoctoral fellow", p: "Francesco works on the quantum ML project with IBM.", links: [L("Website", "https://fran-scala.github.io/")] },
    { y: 2024, k: "Events", c: "#19a7c4", t: "December 2024: Jim, Tin Sum and Aurelien attended NeurIPS 2024 in Vancouver", links: [L("NeurIPS", "https://neurips.cc/")] },
    { y: 2024, k: "Events", c: "#19a7c4", t: "December 2024: Rustem attended the NeurIPS@Paris workshop", links: [L("Workshop", "https://neuripsinparis.github.io/neurips2024paris/")] },
    { y: 2024, k: "Publications", c: "#2563c9", t: "October 2024: Three papers accepted to NeurIPS 2024 in Vancouver", items: ["Theoretical characterization of Gauss-Newton conditioning in Neural networks", "A Comprehensive Analysis on the Learning Curve in Kernel Ridge Regression", "Loss Landscape Characterization of Neural Networks without Over-Parametrization"] },
    { y: 2024, k: "Funding", c: "#1f5fbf", t: "August 2024: The group received an SNF Consolidator grant of 1.7M CHF", links: [L("Details", "https://www.unibas.ch/en/News-Events/News/Uni-People/SNSF-Consolidator-Grants-for-two-researchers.html")] },
    { y: 2024, k: "Events", c: "#19a7c4", t: "July 2024: Tin Sum Cheng and Emanuele Francazi presented at ICML 2024", links: [L("ICML", "https://icml.cc/Conferences/2024")] },
    { y: 2024, k: "Events", c: "#19a7c4", t: "June 2024: Several members attended the Applied Algorithms for ML workshop in Paris", links: [L("Workshop", "https://aaforml.com/")] },
    { y: 2024, k: "Events", c: "#19a7c4", t: "May 2024: Enea Monzio Compagnoni and Rustem Islamov presented at AISTATS 2024", links: [L("AISTATS", "https://aistats.org/aistats2024/")] },
    { y: 2024, k: "Events", c: "#19a7c4", t: "March 2024: Tin Sum Cheng and Emanuele Francazi presented at DeepK2024", links: [L("DeepK 2024", "https://www.esat.kuleuven.be/stadius/E/DEEPK2024/index.php")] },
    { y: 2024, k: "Events", c: "#19a7c4", t: "February 2024: Rustem Islamov attended the Rising Stars in AI Symposium 2024", links: [L("Symposium", "https://cemse.kaust.edu.sa/ai/aii-symp-2024")] }
  ];

  /* ---------- Team ----------
     n: name · g: group · r: role shown (defaults by group) · e: email
     ph: photo in people/ (leave out to show initials)
     about: short bio (from the person's own page) · interests: research-interest tags
     links: [label, url] pairs; the first one is shown on the Team card */
  const TEAM = [
    { n: "Aurelien Lucchi", g: "Professor", r: "Associate Professor", e: "aurelien.lucchi@unibas.ch", ph: "people/aurelien-lucchi.jpg",
      about: "Aurelien Lucchi is an Associate Professor in the Department of Mathematics and Computer Science at the University of Basel and leads the OMLS group. Before coming to Basel, Aurelien was a researcher at the Institute of Machine Learning at ETH Zurich. Aurelien holds a PhD in Computer Science from EPFL and an MSc in Computer Science from INSA Lyon. Aurelien works on the theory of deep learning and stochastic optimization, and on applications of machine learning, in particular fine-tuning and reasoning.",
      interests: ["Deep learning theory", "Stochastic optimization", "Fine-tuning", "Reasoning"],
      links: [["Personal page", "https://alucchi.github.io/"], ["Google Scholar", "https://scholar.google.com/citations?user=V1ONSgIAAAAJ&hl=en"], ["GitHub", "https://github.com/alucchi"], ["ORCID", "https://orcid.org/0000-0001-7015-2710"], ["Bluesky", "https://bsky.app/profile/alucchi.bsky.social"]] },
    { n: "Francesco Scala", g: "Postdocs", r: "Research Postdoctoral Fellow", e: "francesco.scala@unibas.ch", ph: "people/francesco-scala.jpg",
      about: "Francesco Scala joined the OMLS group as a postdoctoral fellow in January 2025. Francesco works on the group's quantum machine learning project with IBM, studying the trainability and exploration of quantum models.",
      interests: ["Quantum machine learning", "Quantum neural networks", "Trainability"],
      links: [["Personal page", "https://fran-scala.github.io/"]] },
    { n: "Foivos Alimisis", g: "Postdocs", r: "Research Postdoctoral Fellow", e: "foivos.alimisis@unibas.ch", ph: "people/foivos-alimisis.jpg",
      about: "Foivos Alimisis is a postdoctoral researcher in the OMLS group. Foivos completed a PhD at the University of Geneva under Prof. Bart Vandereycken, with a thesis on convexity-like structures in problems of linear algebra, formulated as optimization problems over Riemannian manifolds. Current research looks for convexity-like structures in non-convex optimization, with a focus on deep neural networks.",
      interests: ["Non-convex optimization", "Riemannian optimization", "Convexity-like structures", "Deep neural networks"],
      links: [["Personal page", "https://sites.google.com/view/foivos-alimisis"], ["Google Scholar", "https://scholar.google.com/citations?user=0IS4ghgAAAAJ&hl=en"], ["LinkedIn", "https://www.linkedin.com/in/foivos-alimisis-3b91791a2/"], ["PhD thesis", "https://archive-ouverte.unige.ch/unige:183353"]] },
    { n: "Navish Kumar", g: "PhD students", e: "navish.kumar@unibas.ch", ph: "people/navish-kumar.jpg",
      about: "Navish Kumar studies how learning systems change and builds tools that make that change inspectable. Earlier work covered spectral graph theory, gain Laplacians, urban micro-regions and guarantees for natural-gradient methods; current work includes experience replay and rank feasibility.",
      interests: ["Experience replay", "Natural-gradient methods", "Spectral graph theory", "Rank feasibility"],
      links: [["Personal page", "https://kumarnavish.github.io/"], ["Google Scholar", "https://scholar.google.com/citations?user=BFCHfngAAAAJ&hl=en"], ["GitHub", "https://github.com/KumarNavish"], ["University profile", "https://dmi.unibas.ch/de/personen/navish-kumar/"]] },
    { n: "Jim Zhao", g: "PhD students", e: "jim.zhao@unibas.ch", ph: "people/jim-zhao.jpg",
      about: "Jim Zhao has been a PhD student in the OMLS group since 2022, advised by Aurelien Lucchi. Jim's research focuses on quasi-Newton and second-order optimization methods and on efficient, low-precision training of neural networks. Jim holds a B.Sc. and an M.Sc. in Electrical Engineering from the Technical University of Munich (TUM).",
      interests: ["Second-order optimization", "Quasi-Newton methods", "Low-precision training", "Quantization", "Neural collapse"],
      links: [["Personal page", "https://jydzhao.github.io"], ["Google Scholar", "https://scholar.google.com/citations?user=GAxXyUUAAAAJ"], ["GitHub", "https://github.com/jydzhao"], ["LinkedIn", "https://www.linkedin.com/in/jim-z-13743614b"]] },
    { n: "Rustem Islamov", g: "PhD students", e: "rustem.islamov@unibas.ch", ph: "people/rustem-islamov.jpg",
      about: "Rustem Islamov has been a PhD student in the OMLS group since 2023, advised by Aurelien Lucchi. Rustem's research covers the theory and practice of optimization for machine learning, with a focus on deep learning optimizers and training techniques, and on making them efficient and scalable. Before the PhD, Rustem earned an M.Sc. in Data Science at Institut Polytechnique de Paris and a B.Sc. in Applied Mathematics and Physics at MIPT.",
      interests: ["Large-scale optimization", "Scaling laws", "Loss landscapes", "Edge of stability", "Federated learning", "Communication efficiency"],
      links: [["Personal page", "https://rustem-islamov.github.io/"], ["Google Scholar", "https://scholar.google.com/citations?user=dNiHy50AAAAJ&hl=en"], ["GitHub", "https://github.com/Rustem-Islamov"]] },
    { n: "Sabri Meyer", g: "PhD students", e: "sabri.meyer@unibas.ch", ph: "people/sabri-meyer.jpg",
      about: "Sabri Meyer has been a PhD candidate in quantum machine learning in the OMLS group since 2023. The project is funded by the Swiss National Science Foundation and carried out with IBM Research Zurich, and studies the trainability, classical simulability and generalization of quantum models. Sabri holds a B.Sc. and an M.Sc. in Mathematics from the University of Basel and is a teaching assistant for Mathematics of Data Science.",
      interests: ["Quantum machine learning", "Barren plateaus", "Trainability", "Classical simulability", "Double descent"],
      links: [["Personal page", "https://sabrimeyer.github.io/"], ["Google Scholar", "https://scholar.google.com/citations?user=Y4PaSKwAAAAJ&hl=en"], ["GitHub", "https://github.com/sabrimeyer"], ["LinkedIn", "https://www.linkedin.com/in/sabri-meyer-69865b33b/"]] },
    { n: "Nadezhda Ilieva", g: "PhD students", e: "nadezhda.ilieva@unibas.ch", ph: "people/nadezhda-ilieva.jpg",
      about: "Nadezhda Ilieva has been a PhD student in the OMLS group and the ELLIS PhD Programme since October 2025, co-supervised by Aurelien Lucchi and Antonio Orvieto. Current research focuses on state space models and diffusion language models; earlier work covered semidefinite relaxations, the spectra of neural networks, and unsupervised pattern discovery for mobile networks. Nadezhda holds an M.Sc. in Communication Systems from EPFL and a B.Sc. in Telecommunication and Information Engineering from Ss. Cyril and Methodius University in Skopje.",
      interests: ["State space models", "Diffusion language models", "Spectra of neural networks", "Semidefinite relaxations"],
      links: [["Personal page", "https://ilievanadezhda.github.io"], ["Google Scholar", "https://scholar.google.com/citations?hl=en&user=Ey-y1_IAAAAJ"], ["GitHub", "https://github.com/ilievanadezhda"], ["LinkedIn", "https://www.linkedin.com/in/nadezhda-ilieva-93a9051b5/"]] },
    { n: "Vrund Shah", g: "PhD students", e: "vrundashishkumar.shah@unibas.ch", ph: "people/vrund-shah.jpg",
      about: "Vrund Shah joined the OMLS group as a PhD student in 2025. Earlier work, published at ACML 2024, studied calibrated losses for adversarially robust classification with a reject option.",
      interests: ["Machine learning", "Adversarial robustness", "Reject-option classification"],
      links: [["Google Scholar", "https://scholar.google.com/citations?user=KY2nW2oAAAAJ&hl=en"]] },
    { n: "Timur Kharisov", g: "PhD students", e: "timur.kharisov@unibas.ch", ph: "people/timur-kharisov.jpg",
      about: "Timur Kharisov is a PhD student in the OMLS group, supervised by Aurelien Lucchi, working on optimization for deep learning. Timur studied in the M2 Optimization programme at Université Paris-Saclay as a Sophie Germain (FMJH) scholar and holds a B.Sc. in Applied Mathematics and Computer Science from MIPT. Research internships include INRIA (Fairplay team) and Peter Richtárik's group at KAUST.",
      interests: ["Training dynamics", "Stochastic optimization", "Distributed optimization"],
      links: [["Personal page", "https://kharisov.me/"], ["Google Scholar", "https://scholar.google.com/citations?user=qWasd7MAAAAJ&hl=en"]] },
    { n: "Robin Faro", g: "PhD students", e: "robin.faro@unibas.ch", ph: "people/robin-faro.jpg",
      about: "Robin Faro is a PhD student at the University of Basel, jointly supervised by Ilija Bogunovic and Aurelien Lucchi, and part of both the OMLS group and the Rhine AI Lab. Robin works on post-training large language models for reasoning: reinforcement learning and fine-tuning methods that improve how models reason, and curricula that choose which tasks a model should train on and when. Recent work on frontier learning generates fresh training problems on the fly, so that the model keeps training at the edge of its capability. Robin is also interested in agentic AI (multi-turn reinforcement learning, tool use and long-horizon planning) and in diffusion language models.",
      interests: ["Post-training and reasoning", "Curriculum learning", "Agentic AI", "Diffusion language models"],
      links: [["Google Scholar", "https://scholar.google.com/citations?user=ntjwuuMAAAAJ&hl=en"], ["X", "https://x.com/robinfaro13"], ["Rhine AI Lab", "https://rhinelab.ai/team/robin-faro"]] },
    { n: "Antonio Lopardo", g: "PhD students", e: "antonio.lopardo@unibas.ch", ph: "people/antonio-lopardo.jpg",
      about: "Antonio Lopardo is a PhD student at the University of Basel, jointly supervised by Ilija Bogunovic and Aurelien Lucchi, and part of both the OMLS group and the Rhine AI Lab. Antonio works on continual learning for large language models, using reinforcement learning and parameter-efficient fine-tuning to adapt models to evolving tasks and environments, and on post-training for reasoning: RL with verifiable rewards, on-policy distillation and open-model post-training pipelines, including for Apertus, the Swiss AI Initiative's open LLM. A third thread is representation learning: how language models encode structure, and how fine-tuning and RL reshape it. Before the PhD, Antonio was a machine learning engineer at Veezoo, translating natural language to SQL with LLMs. Antonio holds an M.Sc. from ETH Zurich and a B.Sc. from Politecnico di Milano.",
      interests: ["Continual learning for LLMs", "Post-training and reasoning", "Reinforcement learning", "Representation learning"],
      links: [["Personal page", "https://antoniolopardo.github.io/"], ["GitHub", "https://github.com/AntonioLopardo"], ["LinkedIn", "https://www.linkedin.com/in/antonio-lopardo-mle"], ["X", "https://x.com/AntonioLprd"], ["Rhine AI Lab", "https://rhinelab.ai/team/antonio-lopardo"]] },
    { n: "Jan Schmelzer", g: "PhD students", e: "jan.schmelzer@unibas.ch",
      about: "Jan Schmelzer joined the OMLS group as a PhD student in 2026.",
      links: [["LinkedIn", "https://de.linkedin.com/in/jan-schmelzer-244831109"]] },
    { n: "Tin Sum Cheng", g: "Alumni", r: "PhD 2026 · Now postdoc at University of Basel", ph: "people/tin-sum-cheng.jpg",
      about: "Tin Sum Cheng was the group's first PhD graduate, completing a PhD in machine learning under Aurelien Lucchi in 2026 with a thesis on the spectral analysis of feature embeddings in modern deep learning. Since October 2026, Tin Sum has been a postdoctoral researcher in the Analytics & Informatics for Child Health (AICH) group at the University of Basel, working on uncertainty quantification for multimodal foundation models in pediatric healthcare.",
      interests: ["Kernel methods", "Generalization", "Neural collapse", "Multimodal foundation models", "AI for healthcare"],
      links: [["Personal page", "https://tscheng516.github.io/personal_page/"], ["Google Scholar", "https://scholar.google.com/citations?user=5wfAh9kAAAAJ&hl=en"], ["GitHub", "https://github.com/tscheng516"], ["LinkedIn", "https://www.linkedin.com/in/tinsumcheng"], ["CV", "https://tscheng516.github.io/files/Tin_Sum_Cheng_CV.pdf"]] },
    { n: "Enea Monzio Compagnoni", g: "Alumni", r: "PhD 2026 · Now Research Intern at Google", ph: "people/enea-monzio-compagnoni.jpg",
      about: "Enea Monzio Compagnoni completed a PhD in Computer Science, summa cum laude, in the OMLS group under Aurelien Lucchi in November 2026. Enea's research uses stochastic differential equations to study the dynamics of optimizers, hyperparameter scaling laws, distributed learning and differential privacy. Enea is now a Research Intern at Google (Intrinsic) in Zurich, working on model optimization and deployment for robotic perception; earlier roles include Flexion Robotics, Yahoo Research and three years as an AI Quantitative Analyst at UBS.",
      interests: ["Stochastic optimization", "SDEs for optimizers", "Scaling laws", "Distributed learning", "Differential privacy"],
      links: [["Personal page", "https://eneamc.github.io/"], ["Google Scholar", "https://scholar.google.com/citations?user=6qKgak8AAAAJ&hl=en"], ["GitHub", "https://github.com/eneamc"], ["LinkedIn", "https://www.linkedin.com/in/eneamc"], ["X", "https://twitter.com/EneaMC"]] }
  ];
  const ROLE = { "Professor": "Professor", "Postdocs": "Postdoctoral fellow", "PhD students": "PhD student", "Alumni": "Alumni" };
  const AV = [["#0d5563", "#19a7c4"], ["#2563c9", "#2fb7b0"], ["#0e9a7f", "#2563c9"], ["#1f5fbf", "#0e9a7f"], ["#0d4f5c", "#3ddcb2"], ["#2fb7b0", "#1f5fbf"], ["#0e7f77", "#2563c9"]];

  const COURSES = [
    ["Fall Semester 2026", "Foundations of Deep Learning", 301995],
    ["Fall Semester 2026", "Mathematics of Data Science", 301338],
    ["Spring Semester 2026", "Continuous Optimization", 297697],
    ["Fall Semester 2025", "Foundations of Deep Learning", 293640],
    ["Spring Semester 2025", "Continuous Optimization", 291138],
    ["Fall Semester 2024", "Foundations of Deep Learning", 285218],
    ["Spring Semester 2024", "Continuous Optimization", 283033],
    ["Fall Semester 2023", "Foundations of Deep Learning", 277319],
    ["Spring Semester 2023", "Continuous Optimization", 274404]
  ];

  const D = "https://docs.google.com/document/d/";
  // Master's thesis projects: [title, link to the proposal, proposers (names from TEAM, or plain text for external people)]
  const PROJECTS = [
    { area: "Deep Learning", c: ["#2563c9", "#19a7c4"], list: [
      ["Sharpness Dynamics in State Space Models", "https://drive.google.com/file/d/1Ex93QdIOhLNPYksYgPFgiXftn5aNg1nr/view?usp=drive_link", ["Foivos Alimisis", "Aurelien Lucchi"]]] },
    { area: "Optimization", c: ["#19a7c4", "#0e9a7f"], list: [
      ["Benchmarking Muon-type Algorithms for LLM Training", D + "10n9tS1Sttk58CMrpsAJxIN1ksRxTrdUwq9CDRSIPMVw/edit?usp=sharing", ["Rustem Islamov", "Aurelien Lucchi"]],
      ["Optimization Under Generalized Smoothness", D + "1szVWH5ikOrjDzf6CcN-mQ1YrmEHpHYHZHRgncRP0WIA/edit?usp=sharing", ["Foivos Alimisis", "Aurelien Lucchi"]],
      ["Scheduling precision for quantized training", D + "12DqHgxcYnr1wiphwc5DDe6JsMMigy076TkgfgVTNJUw/edit?usp=sharing", ["Jim Zhao", "Aurelien Lucchi"]]] },
    { area: "Quantum", c: ["#0e9a7f", "#7cc94a"], list: [
      ["Computational Complexity of Approximated Parameterized Quantum Models", D + "1H_F87UDIvlPOR2vrMwZi1IDM-e_x7SZhBLYlc0zreus/edit?usp=drive_link", ["Sabri Meyer", "Aurelien Lucchi"]],
      ["Spectral Bias in Classical and Quantum Neural Networks", D + "1DHePsk2cBt4uZnRBhC0_-X0tEeeajiN0hNeGbEvHg_c/edit?usp=sharing", ["Francesco Scala", "Aurelien Lucchi"]],
      ["Spectral de-biasing in hybrid classical-quantum neural networks (industry-partnered)", D + "1TiYVPACexfxn-KdQ1w9xrIu2Hxj9oNpNDyN2xJh-MLI/edit?tab=t.0#heading=h.qe22kypdo1gc", ["Francesco Scala", "Aurelien Lucchi", "Rajiv Krishnakumar (QuantumBasel / QC2)"]]] },
    { area: "Continual Learning", c: ["#1f5fbf", "#2fb7b0"], list: [
      ["Comparing LoRA with Replay Methods Under the Same Memory Constraint", "https://www.overleaf.com/read/mbxwxdjhnkwb#fb9eb1", ["Navish Kumar", "Aurelien Lucchi"]]] }
  ];

  /* Research directions on the home page: a short description and the people (names from TEAM). */
  const TOPICS = ["SDEs", "Adaptive methods", "Training dynamics", "Second-order methods", "Loss landscapes", "Generalization", "Kernel methods", "Distributed optimization", "Compression", "Privacy", "LLMs", "Reinforcement learning", "Diffusion models", "Quantum ML"];
  const RESEARCH = [
    { t: "How optimizers behave",
      s: "We model optimizers such as SGD and Adam as stochastic differential equations to understand their behaviour: why Adam outperforms SGD on some problems, why warm-up helps, what happens at the edge of stability and how hyperparameters should scale. We use these insights to design better step sizes and update rules.",
      people: ["Aurelien Lucchi", "Rustem Islamov", "Enea Monzio Compagnoni", "Foivos Alimisis", "Timur Kharisov", "Jim Zhao"] },
    { t: "Theory of deep learning",
      s: "We study the loss landscapes of neural networks and how the optimizer shapes the solution it finds: curvature and conditioning during training, the geometry of learned features and the emergence of neural collapse, and the learning curves of kernel methods.",
      people: ["Aurelien Lucchi", "Jim Zhao", "Tin Sum Cheng", "Rustem Islamov", "Navish Kumar"] },
    { t: "Distributed and private training",
      s: "We design distributed and federated optimization methods with provable guarantees under gradient compression, slow or Byzantine workers, and differential privacy.",
      people: ["Rustem Islamov", "Enea Monzio Compagnoni", "Aurelien Lucchi"] },
    { t: "Post-training and reasoning",
      s: "We use reinforcement learning to post-train large language models for reasoning across many tasks, training them on problems at the edge of what they can already solve. We also study whether coding agents can debug neural networks by editing their weights directly.",
      people: ["Robin Faro", "Antonio Lopardo", "Aurelien Lucchi"] },
    { t: "Diffusion and state space models",
      s: "We study diffusion language models, which generate a whole sequence in parallel instead of one token at a time, and state space models, whose cost grows linearly with sequence length.",
      people: ["Aurelien Lucchi", "Nadezhda Ilieva", "Robin Faro"] },
    { t: "Quantum machine learning",
      s: "With IBM Research Zurich, we study when quantum models can be trained, whether they can be simulated classically, and how to improve their exploration of parameter space.",
      people: ["Francesco Scala", "Sabri Meyer", "Aurelien Lucchi"] }
  ];

  /* ---------- helpers ---------- */
  const slug = n => n.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const linksHTML = k => k && k.length ? `<div class="links-row">${k.map(x => `<a href="${x.u}" target="_blank" rel="noopener">${x.l} ↗</a>`).join("")}</div>` : "";
  // Highlight group members (current and alumni) in author lists, linking to their profiles.
  // Paper cards use full names; news items use surnames inside a trailing "(...)".
  const esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const memberRe = keys => new RegExp(`(?<![\\p{L}])(${keys.sort((a, b) => b.length - a.length).map(esc).join("|")})(?![\\p{L}])`, "gu");
  let byName, bySurname, nameRe, surRe;
  const indexMembers = () => {
    byName = {}; bySurname = {};
    TEAM.forEach(m => {
      byName[m.n] = m;
      const w = m.n.split(" ");
      bySurname[w.slice(1).join(" ")] = m; bySurname[w[w.length - 1]] = m;
    });
    nameRe = memberRe(Object.keys(byName)); surRe = memberRe(Object.keys(bySurname));
  };
  const memberURL = m => `team/${slug(m.n)}/`;   // all links are relative to <base href>, so the site works in any folder
  const meLink = (m, label) => `<a class="me" href="${memberURL(m)}">${label}</a>`;
  const markAuthors = a => { if (!byName) indexMembers(); return a.replace(nameRe, x => meLink(byName[x], x)); };
  const markNewsAuthors = t => { if (!bySurname) indexMembers(); return t.replace(/\(([^()]*)\)\s*$/, (_, g) => "(" + g.replace(surRe, x => meLink(bySurname[x], x)) + ")"); };

  // First-page preview: thumbs/<arXiv id>.jpg (or thumbs/or-<OpenReview id>.jpg), made by tools/make_thumbs.py,
  // or an explicit `th:` image on the paper. Papers without one keep an empty slot so cards stay aligned.
  const thumbOf = p => {
    if (p.th) return { src: p.th, href: (p.k[0] || {}).u };
    for (const x of p.k || []) {
      const m = x.u.match(/arxiv\.org\/(?:abs|pdf)\/(\d{4}\.\d{4,5})/);
      if (m) return { src: `thumbs/${m[1]}.jpg`, href: `https://arxiv.org/pdf/${m[1]}` };
    }
    const o = (p.k || []).find(x => x.l === "OpenReview");
    if (o) { const id = o.u.split("id=")[1]; return { src: `thumbs/or-${id}.jpg`, href: `https://openreview.net/pdf?id=${id}` }; }
    return null;
  };
  const thumbHTML = th => th ? `<a class="thumb" href="${th.href}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="${th.src}" alt="" loading="lazy" width="320" height="414"></a>` : `<div class="thumb empty" aria-hidden="true"></div>`;
  const paperId = p => "paper-" + slug(thumbOf(p)?.src.split("/").pop().replace(/\.jpg$/, "") || p.t);
  const pubHTML = p => { const th = thumbOf(p); return `<article id="${paperId(p)}" class="pub has-thumb" data-year="${p.y}" data-tags="${p.tags.join('|')}">${thumbHTML(th)}<div class="pbody"><div class="venue">${p.v || "Preprint"}${p.oral ? '<span class="oral">Oral</span>' : ""}<span class="ptags">${p.tags.map(t => `<a href="publications/?topic=${encodeURIComponent(t)}" data-topic="${t}">${t}</a>`).join("")}</span></div><h3><a class="plain" href="publications/#${paperId(p)}">${p.t}</a></h3><p class="authors">${markAuthors(p.a)}</p>${linksHTML(p.k)}</div></article>`; };
  // The newest item (first in NEWS) gets a pulsing dot and a "New" label.
  const newsHTML = n => `<div data-year="${n.y}" class="nitem${n === NEWS[0] ? " latest" : ""}" style="--c:${n.c}"><div class="k">${n.k}${n === NEWS[0] ? '<span class="new">New</span>' : ""}</div><h3>${n.t}</h3>${n.p ? `<p>${n.p}</p>` : ""}${n.items ? `<ul>${n.items.map(i => `<li>${markNewsAuthors(i)}</li>`).join("")}</ul>` : ""}${linksHTML(n.links)}</div>`;
  const chip = (label, pressed, attr) => `<button class="chip" type="button" aria-pressed="${pressed}" ${attr}>${label}</button>`;

  // Photo with initials underneath, shown if the photo is missing or fails to load
  const avatarHTML = (m, size = "") => `<div class="avatar ${size}" aria-hidden="true"><span>${m.n.split(" ").map(s => s[0]).slice(0, 2).join("")}</span>${m.ph ? `<img src="${size === "xs" ? m.ph.replace("people/", "people/small/") : m.ph}" alt="" loading="lazy" decoding="async" width="${size === "xs" ? 80 : 400}" height="${size === "xs" ? 80 : 400}">` : ""}</div>`;

  /* ---------- renderers ---------- */
  // Research directions: a grid of cards, three per row on wide screens.
  function renderResearch() {
    $("#home-research").innerHTML = RESEARCH.map((r, k) => {
      const people = r.people.map(n => TEAM.find(m => m.n === n)).filter(Boolean);
      return `<li class="rrow"><span class="rnum">${String(k + 1).padStart(2, "0")}</span><h3>${r.t}</h3><p>${r.s}</p><div class="rpeople" aria-label="People">${people.map(m => `<a href="${memberURL(m)}" title="${m.n}">${avatarHTML(m, "xs")}</a>`).join("")}</div></li>`;
    }).join("");
  }
  function renderHome() {
    renderResearch();
    $("#home-pubs").innerHTML = PUBS.slice(0, 4).map(pubHTML).join("");
    $("#home-news").innerHTML = NEWS.slice(0, 4).map(newsHTML).join("");
  }
  function renderTeam() {
    const groups = ["All", "Professor", "Postdocs", "PhD students", "Alumni"];
    $("#team-filter").innerHTML = groups.map(g => chip(g, g === "All", `data-team="${g}"`)).join("");
    const card = (m, i) => {
      const a = AV[i % AV.length], url = memberURL(m), l = (m.links || [])[0];
      const tags = (m.interests || []).slice(0, 3);
      return `<article data-role="${m.g}" class="tcard" style="--a1:${a[0]};--a2:${a[1]}">
        <a class="tphoto" href="${url}" tabindex="-1" aria-hidden="true">${avatarHTML(m, "fill")}</a>
        <div class="tbody">
          <h3><a class="plain" href="${url}">${m.n}</a></h3>
          <div class="role">${m.r || ROLE[m.g]}</div>
          ${tags.length ? `<p class="tint">${tags.join(" · ")}</p>` : ""}
          <div class="tfoot">${m.e ? `<a class="mail" href="mailto:${m.e}">${m.e}</a>` : ""}<div class="links-row"><a href="${url}">Profile →</a>${l ? `<a href="${l[1]}" target="_blank" rel="noopener">${l[0]} ↗</a>` : ""}</div></div>
        </div>
      </article>`;
    };
    const cur = ["Professor", "Postdocs", "PhD students"];
    const mem = gs => TEAM.map((m, i) => ({ m, i })).filter(({ m }) => gs.includes(m.g));
    const sec = (title, list) => list.length ? `<section class="team-sec" aria-label="${title}"><h2>${title} <span class="count">${list.length}</span></h2><div class="grid">${list.map(({ m, i }) => card(m, i)).join("")}</div></section>` : "";
    // One continuous 3-per-row grid for current members (professor, postdocs, then PhD students); alumni below
    $("#team-grid").innerHTML = sec("Current members", mem(cur)) + sec("Alumni", mem(["Alumni"]));
  }
  function renderNews() {
    const years = ["All", ...new Set(NEWS.map(n => String(n.y)))];
    $("#news-filter").innerHTML = years.map(y => chip(y, y === "All", `data-news="${y}"`)).join("");
    // News page: newest first, one card per item on a timeline, with year headings
    let html = "", last = null;
    NEWS.forEach(n => {
      if (n.y !== last) { html += `<h2 class="yr">${n.y}</h2>`; last = n.y; }
      html += newsHTML(n);
    });
    $("#news-list").innerHTML = html;
  }
  function renderPubs() {
    const years = ["All", ...new Set(PUBS.map(p => String(p.y)))];
    $("#pub-years").innerHTML = years.map(y => chip(y, y === "All", `data-year="${y}"`)).join("");
    $("#pub-count").textContent = `Showing ${PUBS.length} of ${PUBS.length} papers`;
    let html = "", last = null;
    PUBS.forEach(p => { if (p.y !== last) { html += `<h2 class="year-head">${p.y}</h2>`; last = p.y; } html += pubHTML(p); });
    $("#pub-list").innerHTML = html || '<div class="empty">No papers match. Clear the filter or change the search.</div>';
  }
  function renderStatic() {
    // Teaching dates stay stable in the generated page; the browser marks the current term.
    const courses = {};
    COURSES.forEach(([sem, name, id]) => { (courses[name] = courses[name] || []).push({ sem, id, y: sem.match(/\d{4}/)[0] }); });
    $("#course-grid").innerHTML = Object.entries(courses).map(([name, runs]) => {
      const term = runs[0].sem.split(" ")[0];
      return `<li class="card"><span class="mono">${term} semester</span><h3>${name}</h3><div class="years">${runs.map(r => `<a href="https://vorlesungsverzeichnis.unibas.ch/en/course-directory?id=${r.id}" target="_blank" rel="noopener" data-semester="${r.sem}">${r.y} ↗</a>`).join("")}</div></li>`;
    }).join("");
    // Master's thesis projects: one card each, with the people proposing it
    const joinNames = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " & " + a[a.length - 1];
    $("#project-grid").innerHTML = PROJECTS.flatMap(p => p.list.map(([t, u, by = []]) => {
      const industry = /\(industry-partnered\)/i.test(t), title = t.replace(/\s*\(industry-partnered\)/i, "");
      const members = by.map(n => TEAM.find(x => x.n === n)).filter(Boolean);
      const names = by.map(n => { const x = TEAM.find(y => y.n === n); return x ? `<a href="${memberURL(x)}">${x.n}</a>` : n; });
      return `<li class="card"><span class="mono">${p.area}${industry ? '<span class="tag">Industry partner</span>' : ""}</span><h3><a href="${u}" target="_blank" rel="noopener">${title}</a></h3>${by.length ? `<div class="pby"><div class="rpeople">${members.map(x => `<a href="${memberURL(x)}" title="${x.n}">${avatarHTML(x, "xs")}</a>`).join("")}</div><p>${joinNames(names)}</p></div>` : ""}<a class="more" href="${u}" target="_blank" rel="noopener">Read the proposal ↗</a></li>`;
    })).join("");
  }

  /* ---------- profiles ---------- */
  function renderMember(m) {
    const body = $("#member-body");
    const i = TEAM.indexOf(m), av = AV[i % AV.length], first = m.n.split(" ")[0];
    const papers = PUBS.filter(p => p.a.replace(/\*/g, "").includes(m.n));
    const news = NEWS.filter(n => n.t.includes(m.n) || n.t.includes(first));
    const links = (m.links || []).map(([l, u]) => `<a href="${u}" target="_blank" rel="noopener">${l} ↗</a>`).join("");
    body.innerHTML = `<p><a href="team/">← Team</a></p>
      <div class="member-head" style="--a1:${av[0]};--a2:${av[1]}">${avatarHTML(m, "big")}<div class="member-id"><span class="mono">${m.r || ROLE[m.g]}</span><h1>${m.n}</h1>${m.e ? `<p class="mail"><a href="mailto:${m.e}">${m.e}</a></p>` : ""}${links ? `<div class="links-row">${links}</div>` : ""}</div></div>
      ${m.about || (m.interests && m.interests.length) ? `<div class="member-info">
        ${m.about ? `<div><h2>About</h2><p class="about">${m.about}</p></div>` : ""}
        ${m.interests && m.interests.length ? `<div><h2>Research interests</h2><ul class="tags">${m.interests.map(x => `<li>${x}</li>`).join("")}</ul></div>` : ""}
      </div>` : ""}
      <div class="section"><h2>Publications <span class="count">${papers.length}</span></h2><div style="margin-top:14px">${papers.length ? papers.map(pubHTML).join("") : '<div class="empty">No publications listed yet.</div>'}</div></div>
      ${news.length ? `<div class="section"><h2>In the news</h2><div class="timeline" style="margin-top:18px">${news.map(newsHTML).join("")}</div></div>` : ""}`;
  }

  // Application links are content; the contact-page script handles the form itself.
  $$("[data-apply]").forEach(el => {
    el.innerHTML = `<a class="btn" href="mailto:aurelien.lucchi@unibas.ch">Send us an email</a><a class="btn ghost" href="contact/?type=${el.dataset.apply}">Use the contact form</a>`;
  });

  renderHome(); renderTeam(); renderNews(); renderPubs(); renderStatic();
  if (PUBS.some(p => p.tags.some(t => !TOPICS.includes(t)))) throw new Error("Unknown publication topic");
  if (new Set(PUBS.map(paperId)).size !== PUBS.length) throw new Error("Duplicate publication anchor");
  // Derive plain Markdown from the same sections as HTML. Omit interactive controls.
  function asMarkdown(section) {
    const copy = section.cloneNode(true);
    for (const el of copy.querySelectorAll("button, .tools, .thumb, .hero-legend, .avatar, .rnum, .new, .count, noscript, iframe, .tphoto, .pby .rpeople, #project-grid .more, .tfoot .links-row a:first-child, #member-body > p:first-child")) el.remove();
    if (copy.id === "page-member") copy.prepend(copy.querySelector("h1"));
    for (const badge of copy.querySelectorAll(".travel b, .tag, .oral")) badge.replaceWith(" " + badge.textContent + " ");
    const form = copy.querySelector("#inquiry");
    if (form) form.replaceWith(form.querySelector("#i-open"));
    for (const tag of copy.querySelectorAll(".ptags")) tag.replaceWith(" · " + [...tag.children].map(t => t.textContent).join(", "));
    for (const a of copy.querySelectorAll("a")) {
      const href = a.getAttribute("href"), label = a.textContent.replace(/[↗→]$/, "").trim() || a.title;
      const url = /^[a-z]+:/i.test(href) ? href : "@SITE@/" + href.replace(/^\.\//, "");
      a.replaceWith(a.closest(".authors") ? label : " [" + label + "](" + url + ") ");
    }
    for (const node of copy.querySelectorAll("h1,h2,h3")) node.prepend("\n" + "#".repeat(+node.tagName[1]) + " ");
    for (const item of copy.querySelectorAll("li:not(.card,.rrow)")) item.prepend("- ");
    for (const block of copy.querySelectorAll("h1,h2,h3,p,div,li,article,section,br,.mono")) block.after("\n");
    return copy.textContent.split("\n").map(s => s.trim().replace(/[ \t]+/g, " ")).filter(Boolean).join("\n\n");
  }
  const markdown = {};
  const sections = {};
  for (const section of $$("main > section.page")) {
    if (section.id === "page-member") continue;
    section.removeAttribute("hidden");
    sections[section.id.slice(5)] = section.outerHTML;
    markdown[section.id.slice(5)] = asMarkdown(section);
  }
  const members = {};
  for (const member of TEAM) {
    renderMember(member);
    const section = $("#page-member");
    section.removeAttribute("hidden");
    members[slug(member.n)] = section.outerHTML;
    markdown[memberURL(member)] = asMarkdown(section);
  }
  const data = { PUBS: PUBS.map(p => ({ ...p, id: paperId(p) })), RESEARCH, COURSES, ROLE, TEAM: TEAM.map(m => ({ ...m, slug: slug(m.n) })) };
  const output = document.createElement("script");
  output.id = "build-output";
  output.type = "application/json";
  output.textContent = JSON.stringify({ data, sections, members, markdown }).replace(/</g, "\\u003c");
  document.body.append(output);
})();
