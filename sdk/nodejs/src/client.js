"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemoryOSClient = void 0;
var axios_1 = __importDefault(require("axios"));
var errors_1 = require("./errors");
var MemoryOSClient = /** @class */ (function () {
    function MemoryOSClient(config) {
        this.apiKey = config.apiKey;
        this.sessionId = config.sessionId;
        this.agentName = config.agentName;
        this.agentType = config.agentType;
        this.client = axios_1.default.create({
            baseURL: config.baseUrl || 'https://your-domain.com/api/v1',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': "Bearer ".concat(this.apiKey),
            },
            timeout: 30000,
        });
        // Auto-detect agent framework if not explicitly provided
        if (!this.agentName) {
            var detected = this.detectAgentFramework();
            if (detected) {
                this.agentName = detected.name;
                this.agentType = detected.type;
            }
        }
        // Initialize agent if name is provided or detected
        if (this.agentName) {
            this.initializeAgent(config.projectName || 'default').catch(function (err) {
                console.warn('Failed to initialize agent:', err.message);
            });
        }
        // Response interceptor for error handling
        this.client.interceptors.response.use(function (response) { return response; }, function (error) {
            var _a, _b;
            if (error.response) {
                var status_1 = error.response.status;
                var message = ((_a = error.response.data) === null || _a === void 0 ? void 0 : _a.error) || 'API request failed';
                var details = (_b = error.response.data) === null || _b === void 0 ? void 0 : _b.details;
                // Extract rate limit headers
                var headers = error.response.headers;
                var limit = headers['x-ratelimit-limit'];
                var remaining = headers['x-ratelimit-remaining'];
                var reset = headers['x-ratelimit-reset'];
                switch (status_1) {
                    case 401:
                        throw new errors_1.AuthenticationError(message, details);
                    case 429:
                        throw new errors_1.RateLimitError(message, limit ? parseInt(limit) : undefined, remaining ? parseInt(remaining) : undefined, reset ? parseInt(reset) : undefined);
                    case 400:
                        throw new errors_1.ValidationError(message, details);
                    case 404:
                        throw new errors_1.NotFoundError(message);
                    default:
                        throw new errors_1.MemoryOSError(message, status_1, details);
                }
            }
            if (error.request) {
                throw new errors_1.NetworkError('Network request failed', error);
            }
            throw new errors_1.MemoryOSError(error.message);
        });
    }
    /**
     * Detect if SDK is being used within an agent framework
     * @private
     */
    MemoryOSClient.prototype.detectAgentFramework = function () {
        // Check for CrewAI
        if (typeof global !== 'undefined' && global.__crewai_agent__) {
            var agent = global.__crewai_agent__;
            return {
                name: agent.role || 'CrewAI Agent',
                type: agent.role || 'crewai'
            };
        }
        // Check for LangGraph
        if (typeof global !== 'undefined' && global.__langgraph_agent__) {
            var agent = global.__langgraph_agent__;
            return {
                name: agent.name || 'LangGraph Agent',
                type: 'langgraph'
            };
        }
        // Check for AutoGPT
        if (typeof global !== 'undefined' && global.__autogpt_agent__) {
            var agent = global.__autogpt_agent__;
            return {
                name: agent.name || 'AutoGPT Agent',
                type: 'autonomous'
            };
        }
        return null;
    };
    /**
     * Initialize agent (create initial memory to register agent)
     * @private
     */
    MemoryOSClient.prototype.initializeAgent = function (projectName) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                try {
                    // Agent initialization happens automatically on first memory creation
                    // via /memories/agents endpoint which handles agent_name parameter
                    // No need to pre-create agent - it will be created on first use
                    console.log("Agent \"".concat(this.agentName, "\" will be initialized on first memory creation"));
                }
                catch (error) {
                    // Silently fail - agent features are optional
                    console.warn('Agent initialization note:', error);
                }
                return [2 /*return*/];
            });
        });
    };
    /**
     * Create new memories from conversation messages
     * @param request - Memory creation request with messages and optional user_id
     * @returns Response with created memory IDs
     */
    MemoryOSClient.prototype.createMemory = function (request) {
        return __awaiter(this, void 0, void 0, function () {
            var _i, _a, msg, payload, endpoint, response;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        // Validate before API call
                        if (!request.messages || request.messages.length === 0) {
                            throw new errors_1.ValidationError('At least one message is required');
                        }
                        if (request.messages.length > 100) {
                            throw new errors_1.ValidationError('Maximum 100 messages per request');
                        }
                        for (_i = 0, _a = request.messages; _i < _a.length; _i++) {
                            msg = _a[_i];
                            if (!msg.role || !msg.content) {
                                throw new errors_1.ValidationError("Message missing role or content: ".concat(JSON.stringify(msg)));
                            }
                        }
                        payload = __assign(__assign(__assign(__assign({}, request), (this.sessionId && { session_id: this.sessionId })), (this.agentName && { agent_name: this.agentName })), (this.agentType && { agent_type: this.agentType }));
                        endpoint = this.agentName ? '/memories/agents' : '/memories';
                        return [4 /*yield*/, this.client.post(endpoint, payload)];
                    case 1:
                        response = _b.sent();
                        // Store agent_id and project_id from response for future use
                        if (response.data.agent_id) {
                            this.agentId = response.data.agent_id;
                        }
                        if (response.data.project_id) {
                            this.projectId = response.data.project_id;
                        }
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * List memories with optional filtering and pagination
     * @param request - List request with filters
     * @returns Paginated list of memories
     */
    MemoryOSClient.prototype.listMemories = function () {
        return __awaiter(this, arguments, void 0, function (request) {
            var params, response;
            if (request === void 0) { request = {}; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        params = new URLSearchParams();
                        if (request.user_id !== undefined) {
                            params.append('user_id', request.user_id);
                        }
                        if (request.limit !== undefined) {
                            params.append('limit', request.limit.toString());
                        }
                        if (request.cursor) {
                            params.append('cursor', request.cursor);
                        }
                        if (request.order) {
                            params.append('order', request.order);
                        }
                        if (request.memory_type) {
                            params.append('memory_type', request.memory_type);
                        }
                        if (request.min_confidence !== undefined) {
                            params.append('min_confidence', request.min_confidence.toString());
                        }
                        if (request.include_embedding !== undefined) {
                            params.append('include_embedding', request.include_embedding.toString());
                        }
                        return [4 /*yield*/, this.client.get("/memories?".concat(params.toString()))];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Get usage statistics for the authenticated user
     * @returns Usage stats including API calls, storage, and limits
     */
    MemoryOSClient.prototype.getStats = function () {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.client.get('/stats')];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Get knowledge graph data (requires Clerk authentication, not API key)
     * Note: This endpoint is typically used from the dashboard UI
     * @returns Graph nodes and links
     */
    MemoryOSClient.prototype.getGraph = function () {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.client.get('/graph')];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Helper: Create memory from simple text conversation
     * @param userMessage - User's message
     * @param assistantMessage - Assistant's response
     * @param userId - Optional end user ID for B2B use cases
     * @param metadata - Optional metadata
     */
    MemoryOSClient.prototype.addConversation = function (userMessage, assistantMessage, userId, metadata) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.createMemory({
                        messages: [
                            { role: 'user', content: userMessage },
                            { role: 'assistant', content: assistantMessage },
                        ],
                        user_id: userId,
                        metadata: metadata,
                    })];
            });
        });
    };
    /**
     * Helper: Create memory from single user message
     * @param message - User's message
     * @param userId - Optional end user ID
     * @param metadata - Optional metadata
     */
    MemoryOSClient.prototype.addMessage = function (message, userId, metadata) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.createMemory({
                        messages: [{ role: 'user', content: message }],
                        user_id: userId,
                        metadata: metadata,
                    })];
            });
        });
    };
    /**
     * Helper: List all memories for a specific user
     * @param userId - End user ID
     * @param limit - Max results per page
     */
    MemoryOSClient.prototype.getUserMemories = function (userId_1) {
        return __awaiter(this, arguments, void 0, function (userId, limit) {
            if (limit === void 0) { limit = 20; }
            return __generator(this, function (_a) {
                return [2 /*return*/, this.listMemories({ user_id: userId, limit: limit })];
            });
        });
    };
    /**
     * Helper: List personal memories (no end user)
     * @param limit - Max results per page
     */
    MemoryOSClient.prototype.getPersonalMemories = function () {
        return __awaiter(this, arguments, void 0, function (limit) {
            if (limit === void 0) { limit = 20; }
            return __generator(this, function (_a) {
                return [2 /*return*/, this.listMemories({ user_id: 'self', limit: limit })];
            });
        });
    };
    /**
     * Helper: List all memories across all users
     * @param limit - Max results per page
     */
    MemoryOSClient.prototype.getAllMemories = function () {
        return __awaiter(this, arguments, void 0, function (limit) {
            if (limit === void 0) { limit = 20; }
            return __generator(this, function (_a) {
                return [2 /*return*/, this.listMemories({ user_id: 'all', limit: limit })];
            });
        });
    };
    /**
     * Update an existing memory
     * @param memoryId - Memory ID to update
     * @param updates - Fields to update
     */
    MemoryOSClient.prototype.updateMemory = function (memoryId, updates) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.client.patch("/memories/".concat(memoryId), updates)];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Delete multiple memories at once
     * @param memoryIds - Array of memory IDs to delete
     * @param hard - Permanently delete (true) or soft delete (false)
     */
    MemoryOSClient.prototype.deleteMemories = function (memoryIds_1) {
        return __awaiter(this, arguments, void 0, function (memoryIds, hard) {
            var response;
            if (hard === void 0) { hard = false; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.client.delete('/memories/batch', {
                            data: {
                                memory_ids: memoryIds,
                                hard: hard,
                            },
                        })];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Search memories with semantic similarity
     * Search memories with semantic similarity
     *
     * Note: agentId, conversationId, sessionId, and teamId filter on
     * the JSONB metadata column, not separate indexed columns.
     *
     * @param options - Search options
     */
    MemoryOSClient.prototype.searchMemories = function (options) {
        return __awaiter(this, void 0, void 0, function () {
            var params, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        params = new URLSearchParams();
                        params.append('query', options.query);
                        if (options.userId)
                            params.append('user_id', options.userId);
                        // Metadata filters (JSONB column)
                        if (options.agentId)
                            params.append('agent_id', options.agentId);
                        if (options.conversationId)
                            params.append('conversation_id', options.conversationId);
                        if (options.sessionId)
                            params.append('session_id', options.sessionId);
                        if (options.teamId)
                            params.append('team_id', options.teamId);
                        if (options.limit)
                            params.append('limit', options.limit.toString());
                        if (options.mode)
                            params.append('mode', options.mode);
                        if (options.threshold)
                            params.append('threshold', options.threshold.toString());
                        if (options.memoryType)
                            params.append('memory_type', options.memoryType);
                        if (options.minConfidence)
                            params.append('min_confidence', options.minConfidence.toString());
                        return [4 /*yield*/, this.client.get("/memories/search?".concat(params.toString()))];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * List memories for the current agent
     * @param options - List options
     */
    MemoryOSClient.prototype.listAgentMemories = function (options) {
        return __awaiter(this, void 0, void 0, function () {
            var params, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!this.agentId) {
                            throw new Error('Agent not initialized. Create a memory first or provide agentName in constructor.');
                        }
                        params = new URLSearchParams();
                        params.append('agent_id', this.agentId);
                        if (options === null || options === void 0 ? void 0 : options.limit)
                            params.append('limit', options.limit.toString());
                        if (options === null || options === void 0 ? void 0 : options.cursor)
                            params.append('cursor', options.cursor);
                        if ((options === null || options === void 0 ? void 0 : options.includeTeam) !== undefined)
                            params.append('include_team', options.includeTeam.toString());
                        if ((options === null || options === void 0 ? void 0 : options.includeProject) !== undefined)
                            params.append('include_project', options.includeProject.toString());
                        return [4 /*yield*/, this.client.get("/memories/agents?".concat(params.toString()))];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Detect if new content contradicts existing memories
     * @param content - New memory content to check
     * @param options - Detection options
     */
    MemoryOSClient.prototype.detectContradictions = function (options) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.client.post('/memories/detect-contradictions', {
                            content: options.content,
                            user_id: options.userId,
                            confidence: (_a = options.confidence) !== null && _a !== void 0 ? _a : 0.8,
                        })];
                    case 1:
                        response = _b.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Update belief when new evidence contradicts existing memory
     * @param options - Update options
     */
    MemoryOSClient.prototype.updateBelief = function (options) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.client.post('/memories/update-belief', {
                            content: options.content,
                            user_id: options.userId,
                            confidence: (_a = options.confidence) !== null && _a !== void 0 ? _a : 0.8,
                            strategy: (_b = options.strategy) !== null && _b !== void 0 ? _b : 'auto',
                            contradicting_memory_id: options.contradictingMemoryId,
                            metadata: options.metadata,
                        })];
                    case 1:
                        response = _c.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Get complete provenance and lineage of a memory
     * @param memoryId - Memory ID to get lineage for
     * @param format - Response format ('full', 'timeline', or 'chain')
     */
    MemoryOSClient.prototype.getMemoryLineage = function (memoryId_1) {
        return __awaiter(this, arguments, void 0, function (memoryId, format) {
            var response;
            if (format === void 0) { format = 'full'; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.client.get("/memories/".concat(memoryId, "/lineage?format=").concat(format))];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Create multiple memories at once (batch operation)
     * @param memories - Array of memory objects
     */
    MemoryOSClient.prototype.createMemoriesBatch = function (memories) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.client.post('/memories/batch/create', {
                            memories: memories,
                            generate_embeddings: true,
                        })];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Export memories in bulk
     * @param options - Export options
     */
    MemoryOSClient.prototype.exportMemories = function (options) {
        return __awaiter(this, void 0, void 0, function () {
            var payload, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        payload = {
                            format: (options === null || options === void 0 ? void 0 : options.format) || 'json',
                        };
                        if (options === null || options === void 0 ? void 0 : options.userId)
                            payload.user_id = options.userId;
                        if (options === null || options === void 0 ? void 0 : options.memoryType)
                            payload.memory_type = options.memoryType;
                        if ((options === null || options === void 0 ? void 0 : options.minConfidence) !== undefined)
                            payload.min_confidence = options.minConfidence;
                        if (options === null || options === void 0 ? void 0 : options.includeEmbeddings)
                            payload.include_embeddings = options.includeEmbeddings;
                        if (options === null || options === void 0 ? void 0 : options.dateFrom)
                            payload.date_from = options.dateFrom;
                        if (options === null || options === void 0 ? void 0 : options.dateTo)
                            payload.date_to = options.dateTo;
                        return [4 /*yield*/, this.client.post('/memories/batch/export', payload)];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Cancel a running or pending batch job
     * @param jobId - Batch job ID to cancel
     */
    MemoryOSClient.prototype.cancelBatchJob = function (jobId) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.client.post("/batch-jobs/".concat(jobId, "/cancel"))];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Retry a failed batch job
     * @param jobId - Batch job ID to retry
     */
    MemoryOSClient.prototype.retryBatchJob = function (jobId) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.client.post("/batch-jobs/".concat(jobId, "/retry"))];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Get batch job status
     * @param jobId - Batch job ID
     */
    MemoryOSClient.prototype.getBatchJobStatus = function (jobId) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.client.get("/batch-jobs/".concat(jobId))];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Generate or regenerate embeddings for memories
     * @param options - Embedding generation options
     */
    MemoryOSClient.prototype.generateEmbeddingsBatch = function (options) {
        return __awaiter(this, void 0, void 0, function () {
            var payload, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        payload = {
                            regenerate_all: (options === null || options === void 0 ? void 0 : options.regenerateAll) || false,
                        };
                        if (options === null || options === void 0 ? void 0 : options.memoryIds)
                            payload.memory_ids = options.memoryIds;
                        if (options === null || options === void 0 ? void 0 : options.userId)
                            payload.user_id = options.userId;
                        if (options === null || options === void 0 ? void 0 : options.memoryType)
                            payload.memory_type = options.memoryType;
                        return [4 /*yield*/, this.client.post('/memories/batch/embeddings', payload)];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Get statistics about embeddings coverage
     */
    MemoryOSClient.prototype.getEmbeddingStatistics = function () {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.client.get('/memories/batch/embeddings')];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Run reflection analysis on memories to generate insights
     * @param options - Reflection options
     */
    MemoryOSClient.prototype.reflectOnMemories = function (options) {
        return __awaiter(this, void 0, void 0, function () {
            var payload, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        payload = {
                            timeWindowDays: (options === null || options === void 0 ? void 0 : options.timeWindowDays) || 7,
                            analysisDepth: (options === null || options === void 0 ? void 0 : options.analysisDepth) || 'shallow',
                            dryRun: (options === null || options === void 0 ? void 0 : options.dryRun) || false,
                            minPatternStrength: (options === null || options === void 0 ? void 0 : options.minPatternStrength) || 0.7,
                            useBatch: (options === null || options === void 0 ? void 0 : options.useBatch) || false,
                        };
                        return [4 /*yield*/, this.client.post('/memories/reflect', payload)];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Consolidate duplicate or similar memories
     * @param options - Consolidation options
     */
    MemoryOSClient.prototype.consolidateMemories = function (options) {
        return __awaiter(this, void 0, void 0, function () {
            var payload, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        payload = {
                            similarity_threshold: (options === null || options === void 0 ? void 0 : options.similarityThreshold) || 0.90,
                            check_redundancy: (options === null || options === void 0 ? void 0 : options.checkRedundancy) !== false,
                            dry_run: (options === null || options === void 0 ? void 0 : options.dryRun) || false,
                            use_batch: (options === null || options === void 0 ? void 0 : options.useBatch) || false,
                        };
                        return [4 /*yield*/, this.client.post('/memories/consolidate', payload)];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    // Auto-maintenance configuration methods
    /**
     * Configure automatic memory consolidation
     */
    MemoryOSClient.prototype.configureAutoConsolidation = function (options) {
        return __awaiter(this, void 0, void 0, function () {
            var payload, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        payload = {
                            consolidation_enabled: options.enabled,
                            consolidation_frequency: options.frequency || 'weekly',
                            consolidation_similarity_threshold: options.similarityThreshold || 0.95,
                            consolidation_notify_on_merge: options.notifyOnMerge || false,
                        };
                        return [4 /*yield*/, this.client.post('/auto-maintenance/config', payload)];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Configure automatic memory reflection
     */
    MemoryOSClient.prototype.configureAutoReflection = function (options) {
        return __awaiter(this, void 0, void 0, function () {
            var payload, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        payload = {
                            reflection_enabled: options.enabled,
                            reflection_frequency: options.frequency || 'weekly',
                            reflection_time_window_days: options.timeWindowDays || 7,
                            reflection_analysis_depth: options.analysisDepth || 'shallow',
                            reflection_min_pattern_strength: options.minPatternStrength || 0.7,
                        };
                        return [4 /*yield*/, this.client.post('/auto-maintenance/config', payload)];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Configure automatic embedding generation
     */
    MemoryOSClient.prototype.configureAutoEmbeddings = function (options) {
        return __awaiter(this, void 0, void 0, function () {
            var payload, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        payload = {
                            embedding_generation_enabled: options.enabled,
                            embedding_check_frequency: options.checkFrequency || 'daily',
                        };
                        return [4 /*yield*/, this.client.post('/auto-maintenance/config', payload)];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Get current auto-maintenance configuration
     */
    MemoryOSClient.prototype.getAutoMaintenanceConfig = function () {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.client.get('/auto-maintenance/config')];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Update auto-maintenance configuration
     */
    MemoryOSClient.prototype.updateAutoMaintenanceConfig = function (config) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.client.post('/auto-maintenance/config', config)];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Disable all auto-maintenance features
     */
    MemoryOSClient.prototype.disableAutoMaintenance = function () {
        return __awaiter(this, void 0, void 0, function () {
            var payload, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        payload = {
                            consolidation_enabled: false,
                            reflection_enabled: false,
                            embedding_generation_enabled: false,
                        };
                        return [4 /*yield*/, this.client.post('/auto-maintenance/config', payload)];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    /**
     * Reset auto-maintenance configuration to defaults
     */
    MemoryOSClient.prototype.resetAutoMaintenanceConfig = function () {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.client.delete('/auto-maintenance/config')];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                }
            });
        });
    };
    return MemoryOSClient;
}());
exports.MemoryOSClient = MemoryOSClient;
