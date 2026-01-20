# Changelog

All notable changes to the MemoryStack SDKs will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.3] - 2025-12-08

### Added
- Simplified API with `add()` and `search()` methods
- Default production URL (no need to specify `base_url` anymore)
- Automatic retry with exponential backoff
- Configurable logging support
- Rate limit headers in `RateLimitError`

### Changed
- Deprecated `createMemory()` in favor of `add()`
- Deprecated `searchMemories()` in favor of `search()`
- Improved error messages with request IDs

### Fixed
- Fixed unreachable code in Python SDK
- Fixed test imports in Python SDK

## [1.0.2] - 2025-11-30

### Added
- Multi-agent support with agent handoffs
- Team memory sharing
- Session and conversation tracking
- Batch operations for bulk memory creation
- Memory consolidation and reflection APIs

### Changed
- Improved hybrid search with RRF (Reciprocal Rank Fusion)
- Better scoping with organization, project, and agent isolation

## [1.0.1] - 2025-11-15

### Added
- Multimodal support (images, documents, audio)
- B2B user isolation with `user_id` parameter
- Memory lineage and provenance tracking
- Contradiction detection and belief updates

### Fixed
- Fixed pagination cursor handling
- Improved error handling for network failures

## [1.0.0] - 2025-11-01

### Added
- Initial release
- Core memory operations (create, read, update, delete)
- Semantic search with vector embeddings
- Knowledge graph integration
- TypeScript and Python SDKs
- Comprehensive examples and documentation
