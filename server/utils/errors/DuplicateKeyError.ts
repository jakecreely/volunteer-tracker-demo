/**
 * Represents an error that occurs when a duplicate key is encountered.
 */
export class DuplicateKeyError extends Error {
    constructor(message?: string) {
        super(message);
        this.name = 'DuplicateKeyError';
    }
}