"use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.NetworkError = exports.NotFoundError = exports.ValidationError = exports.RateLimitError = exports.AuthenticationError = exports.MemoryOSError = void 0;
/**
 * Base error class for Memory OS SDK
 */
var MemoryOSError = /** @class */ (function (_super) {
    __extends(MemoryOSError, _super);
    function MemoryOSError(message, statusCode, details) {
        var _this = _super.call(this, message) || this;
        _this.name = 'MemoryOSError';
        _this.statusCode = statusCode;
        _this.details = details;
        // Maintains proper stack trace for where our error was thrown (only available on V8)
        if (Error.captureStackTrace) {
            Error.captureStackTrace(_this, _this.constructor);
        }
        return _this;
    }
    return MemoryOSError;
}(Error));
exports.MemoryOSError = MemoryOSError;
/**
 * Authentication error (401)
 */
var AuthenticationError = /** @class */ (function (_super) {
    __extends(AuthenticationError, _super);
    function AuthenticationError(message, details) {
        if (message === void 0) { message = 'Invalid or missing API key'; }
        var _this = _super.call(this, message, 401, details) || this;
        _this.name = 'AuthenticationError';
        return _this;
    }
    return AuthenticationError;
}(MemoryOSError));
exports.AuthenticationError = AuthenticationError;
/**
 * Rate limit exceeded error (429)
 */
var RateLimitError = /** @class */ (function (_super) {
    __extends(RateLimitError, _super);
    function RateLimitError(message, limit, remaining, reset) {
        if (message === void 0) { message = 'Rate limit exceeded'; }
        var _this = _super.call(this, message, 429) || this;
        _this.name = 'RateLimitError';
        _this.limit = limit;
        _this.remaining = remaining;
        _this.reset = reset;
        return _this;
    }
    return RateLimitError;
}(MemoryOSError));
exports.RateLimitError = RateLimitError;
/**
 * Validation error (400)
 */
var ValidationError = /** @class */ (function (_super) {
    __extends(ValidationError, _super);
    function ValidationError(message, details) {
        var _this = _super.call(this, message, 400, details) || this;
        _this.name = 'ValidationError';
        return _this;
    }
    return ValidationError;
}(MemoryOSError));
exports.ValidationError = ValidationError;
/**
 * Not found error (404)
 */
var NotFoundError = /** @class */ (function (_super) {
    __extends(NotFoundError, _super);
    function NotFoundError(message) {
        if (message === void 0) { message = 'Resource not found'; }
        var _this = _super.call(this, message, 404) || this;
        _this.name = 'NotFoundError';
        return _this;
    }
    return NotFoundError;
}(MemoryOSError));
exports.NotFoundError = NotFoundError;
/**
 * Network error
 */
var NetworkError = /** @class */ (function (_super) {
    __extends(NetworkError, _super);
    function NetworkError(message, originalError) {
        var _this = _super.call(this, message, undefined, originalError) || this;
        _this.name = 'NetworkError';
        return _this;
    }
    return NetworkError;
}(MemoryOSError));
exports.NetworkError = NetworkError;
