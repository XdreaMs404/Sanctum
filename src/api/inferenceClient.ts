/**
 * Inference Client — Sanctum
 * 
 * Client for AI inference with token-by-token streaming.
 * Supports immediate stop and different models.
 */

import { generateMockResponse, tokenize, getModelConfig, type ModelId } from '../mocks/mockAI';
import type { Attachment } from '../ui/composer/AttachmentChips';

export interface StreamCallbacks {
    onToken: (token: string, fullText: string) => void;
    onComplete: (fullText: string) => void;
    onError: (error: Error) => void;
}

export interface InferenceRequest {
    prompt: string;
    modelId: ModelId;
    attachments?: Attachment[];
    threadId: string;
}

interface StreamController {
    stop: () => void;
    isRunning: () => boolean;
}

// Active streams by thread ID
const activeStreams = new Map<string, StreamController>();

/**
 * Start streaming inference for a prompt
 */
export async function streamInference(
    request: InferenceRequest,
    callbacks: StreamCallbacks
): Promise<StreamController> {
    const { prompt, modelId, attachments = [], threadId } = request;

    // Stop any existing stream for this thread
    stopStream(threadId);

    const config = getModelConfig(modelId);
    const response = generateMockResponse(prompt, modelId, attachments);
    const tokens = tokenize(response);

    let stopped = false;
    let currentIndex = 0;
    let fullText = '';

    const controller: StreamController = {
        stop: () => {
            stopped = true;
        },
        isRunning: () => !stopped && currentIndex < tokens.length,
    };

    activeStreams.set(threadId, controller);

    // Stream tokens
    const streamTokens = async () => {
        try {
            // Initial "thinking" delay before tokens start streaming
            await sleep(config.thinkingDelayMs);

            while (currentIndex < tokens.length && !stopped) {
                const token = tokens[currentIndex];
                fullText += token;

                callbacks.onToken(token, fullText);
                currentIndex++;

                // Variable delay based on token type
                let delay = config.tokenDelayMs;

                // Add variation
                if (token === '\n') {
                    delay *= 2; // Pause at newlines
                } else if (/[.!?]/.test(token)) {
                    delay *= 1.5; // Slight pause at sentence end
                } else {
                    delay += Math.random() * 10 - 5; // Small random variation
                }

                await sleep(Math.max(10, delay));
            }

            if (!stopped) {
                callbacks.onComplete(fullText);
            } else {
                // Even if stopped, call complete with partial text
                callbacks.onComplete(fullText);
            }
        } catch (error) {
            callbacks.onError(error instanceof Error ? error : new Error(String(error)));
        } finally {
            activeStreams.delete(threadId);
        }
    };

    // Start streaming in background
    streamTokens();

    return controller;
}

/**
 * Stop an active stream
 */
export function stopStream(threadId: string): boolean {
    const controller = activeStreams.get(threadId);
    if (controller) {
        controller.stop();
        activeStreams.delete(threadId);
        return true;
    }
    return false;
}

/**
 * Check if a stream is active
 */
export function isStreaming(threadId: string): boolean {
    const controller = activeStreams.get(threadId);
    return controller?.isRunning() ?? false;
}

/**
 * Stop all active streams
 */
export function stopAllStreams(): void {
    for (const [_threadId, controller] of activeStreams) {
        controller.stop();
    }
    activeStreams.clear();
}

// Helper
function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}
