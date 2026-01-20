# MemoryStack Research Papers

This directory contains research papers and methodology documentation for MemoryStack.

## Papers

### memorystack_longmemeval.tex

**Title:** MemoryStack: Multi-Stage Retrieval-Augmented Memory for Long-Term AI Agents

**Author:** Pandurang Mopgar (research@memorystack.app)

**Abstract:** Presents MemoryStack's multi-stage retrieval system achieving 92.6% accuracy on LongMemEval benchmark across 500 questions spanning six categories.

**Key Results:**
- **92.6% overall accuracy** on LongMemEval
- 98.6% on Single-Session User
- 91.1% on Single-Session Assistant
- 89.5% on Multi-Session
- 93.3% on Preference
- **97.4% on Knowledge Update** (76/78 correct)

**Key Innovations:**
- Query Classification (routes to appropriate memory sources)
- Query Expansion (addresses vocabulary mismatch)
- Hybrid Search with RRF (combines vector + text)
- Relationship Enhancement (SUPERSEDES filtering for knowledge updates)
- LLM Re-ranking (semantic relevance scoring)

**Comparison:**
- MemoryStack: 92.6% overall
- Zep (gpt-4o): 71.2% overall
- Full-context (gpt-4o): 60.2% overall

## Documentation

- **METHODOLOGY.md** - Detailed technical methodology
- **REPRODUCIBILITY_GUIDE.md** - Step-by-step benchmark reproduction

## Building the Paper

### Requirements
- LaTeX distribution (TeX Live, MiKTeX, or MacTeX)
- Required packages: booktabs, amsmath, algorithm, algorithmic, hyperref, tikz

### Compile
```bash
# Using the build script (Windows)
./build.ps1

# Or manually
pdflatex memorystack_longmemeval.tex
pdflatex memorystack_longmemeval.tex
pdflatex memorystack_longmemeval.tex
```

## Citation

If you use MemoryStack in your research, please cite:

```bibtex
@article{mopgar2025memorystack,
  title={MemoryStack: Multi-Stage Retrieval-Augmented Memory for Long-Term AI Agents},
  author={Mopgar, Pandurang},
  journal={arXiv preprint},
  year={2025}
}
```

## Contact

- Email: research@memorystack.app
- GitHub: https://github.com/memorystack-labs/memorystack
