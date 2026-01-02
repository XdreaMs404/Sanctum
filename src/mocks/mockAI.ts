/**
 * Mock AI — Sanctum
 * 
 * Mock AI responses with model-specific styles and content.
 * Generates token-by-token streaming with variable speeds.
 */

import type { Attachment } from '../ui/composer/AttachmentChips';

export type ModelId = 'general' | 'reasoning' | 'code' | 'vision' | 'image';

interface ModelConfig {
    name: string;
    tokenDelayMs: number;
    thinkingDelayMs: number;
    style: 'conversational' | 'analytical' | 'technical' | 'visual' | 'creative';
}

const MODEL_CONFIGS: Record<ModelId, ModelConfig> = {
    general: {
        name: 'General',
        tokenDelayMs: 30,
        thinkingDelayMs: 800,
        style: 'conversational',
    },
    reasoning: {
        name: 'Reasoning',
        tokenDelayMs: 50,
        thinkingDelayMs: 1200,
        style: 'analytical',
    },
    code: {
        name: 'Code',
        tokenDelayMs: 25,
        thinkingDelayMs: 1500,
        style: 'technical',
    },
    vision: {
        name: 'Vision',
        tokenDelayMs: 40,
        thinkingDelayMs: 1000,
        style: 'visual',
    },
    image: {
        name: 'Image Gen',
        tokenDelayMs: 60,
        thinkingDelayMs: 2000,
        style: 'creative',
    },
};

export function getModelConfig(modelId: ModelId): ModelConfig {
    return MODEL_CONFIGS[modelId] ?? MODEL_CONFIGS.general;
}

export function generateMockResponse(
    prompt: string,
    modelId: ModelId,
    attachments: Attachment[] = []
): string {
    const config = getModelConfig(modelId);
    const hasImageAttachment = attachments.some(a => a.type === 'image');
    const hasPdfAttachment = attachments.some(a => a.type === 'pdf');

    // Vision model with attachments
    if (modelId === 'vision' && (hasImageAttachment || hasPdfAttachment)) {
        return generateVisionResponse(attachments);
    }

    // Model-specific responses
    switch (config.style) {
        case 'conversational':
            return generateConversationalResponse(prompt);
        case 'analytical':
            return generateAnalyticalResponse(prompt);
        case 'technical':
            return generateTechnicalResponse(prompt);
        case 'visual':
            return generateVisualResponse(prompt);
        case 'creative':
            return generateCreativeResponse(prompt);
        default:
            return generateConversationalResponse(prompt);
    }
}

function generateVisionResponse(attachments: Attachment[]): string {
    const imageCount = attachments.filter(a => a.type === 'image').length;
    const pdfCount = attachments.filter(a => a.type === 'pdf').length;

    let analysis = `## 🔍 Vision Analysis\n\n`;

    if (imageCount > 0) {
        analysis += `I've analyzed **${imageCount} image${imageCount > 1 ? 's' : ''}** you provided.\n\n`;
        analysis += `### Image Analysis Results\n\n`;
        analysis += `**Primary objects detected:**\n`;
        analysis += `- Main subject with high confidence (94%)\n`;
        analysis += `- Background elements identified\n`;
        analysis += `- Color palette: warm tones with neutral accents\n\n`;
        analysis += `**Content description:**\n`;
        analysis += `The image appears to show a professional composition with clear focus on the main subject. `;
        analysis += `The lighting and framing suggest intentional artistic or commercial use.\n\n`;
    }

    if (pdfCount > 0) {
        analysis += `I've analyzed **${pdfCount} PDF document${pdfCount > 1 ? 's' : ''}**.\n\n`;
        analysis += `### Document Analysis\n\n`;
        analysis += `**Document summary:**\n`;
        analysis += `- Total pages: ~5 (estimated)\n`;
        analysis += `- Language: English\n`;
        analysis += `- Content type: Technical/Professional\n\n`;
        analysis += `**Key sections identified:**\n`;
        analysis += `1. Introduction and overview\n`;
        analysis += `2. Main content body\n`;
        analysis += `3. Conclusions or summary\n`;
    }

    analysis += `\n*This is a mock analysis. In production, actual computer vision would be applied.*`;

    return analysis;
}

function generateConversationalResponse(_prompt: string): string {
    const responses = [
        `I understand what you're asking about. Let me help you with that.

**Here's my take on this:**

Your question touches on some interesting points. Privacy and thoughtful discussion are at the core of what I do here in Sanctum.

Some things to keep in mind:
- I'm here to assist without judgment
- Your conversation stays private
- Feel free to explore any topic

Is there a specific aspect you'd like me to dive deeper into?`,

        `That's a great question! Let me share my thoughts.

**Key insights:**

1. This topic has multiple angles to consider
2. There's nuance that's worth exploring
3. I can provide different perspectives

Here's what I think is most relevant to your query:

The core of your question seems to be about understanding and exploration. I'm happy to discuss this openly and help you find the information or perspective you're looking for.

What would you like to focus on next?`,

        `Thanks for bringing this up. I'll give you a thoughtful response.

**My perspective:**

This is exactly the kind of topic where having an uncensored, private AI assistant is valuable. You can explore ideas freely here.

Some considerations:
- There are multiple valid viewpoints
- Context matters significantly
- Open discussion leads to better understanding

Let me know if you want me to elaborate on any particular aspect!`,
    ];

    return responses[Math.floor(Math.random() * responses.length)];
}

function generateAnalyticalResponse(_prompt: string): string {
    return `## Analysis

Let me break this down systematically.

### Step 1: Understanding the Problem

First, let's identify the core elements of your query:
- **Primary subject**: The main topic you've raised
- **Context**: The surrounding circumstances
- **Constraints**: Any limitations to consider

### Step 2: Logical Reasoning

Applying structured reasoning:

1. **Premise A**: Based on your input, we can establish...
2. **Premise B**: Additionally, we should consider...
3. **Inference**: Combining these premises leads to...

### Step 3: Conclusion

**Therefore**, the most logical conclusion is:

> Based on careful analysis, the answer involves considering multiple factors and weighing them against each other. The optimal approach depends on your specific priorities.

### Confidence Level

I have **moderate-to-high confidence** in this analysis, though additional context could refine these conclusions.

*Would you like me to explore any specific aspect in more depth?*`;
}

function generateTechnicalResponse(_prompt: string): string {
    return `Here's a technical solution for your request:

\`\`\`typescript
// Solution implementation
interface Config {
  option: string;
  enabled: boolean;
  value: number;
}

function processData(input: string, config: Config): Result {
  // Validate input
  if (!input || input.trim() === '') {
    throw new Error('Input cannot be empty');
  }
  
  // Apply configuration
  const processed = applyConfig(input, config);
  
  // Return structured result
  return {
    success: true,
    data: processed,
    timestamp: new Date().toISOString()
  };
}

// Usage example
const result = processData("sample", {
  option: "default",
  enabled: true,
  value: 42
});
\`\`\`

**Key points about this implementation:**

1. **Type safety**: Uses TypeScript interfaces for compile-time checks
2. **Error handling**: Validates input before processing
3. **Clean structure**: Follows single responsibility principle

**To use this code:**

1. Copy the code to your project
2. Install any required dependencies
3. Import and call the function with your data

Let me know if you need me to modify or extend this solution!`;
}

function generateVisualResponse(_prompt: string): string {
    return `## Visual Analysis

Based on your description, here's what I can help you understand:

**Visual Interpretation:**

The elements you're describing suggest a composition with:
- Clear visual hierarchy
- Balanced spatial arrangement
- Intentional color relationships

**Recommendations:**

If you're working on a design:
1. Consider the rule of thirds for placement
2. Ensure adequate contrast for readability
3. Use consistent spacing throughout

*For actual image analysis, please attach an image and I'll provide detailed computer vision insights.*`;
}

function generateCreativeResponse(_prompt: string): string {
    return `## 🎨 Creative Generation

I understand you're looking for creative output. Here's what I can offer:

**Concept Development:**

Based on your prompt, I envision:

> *A scene where light and shadow dance together, creating depth and mystery. The composition draws the eye naturally toward the focal point, while subtle details reward closer inspection.*

**Style Suggestions:**

- **Mood**: Atmospheric, evocative
- **Palette**: Rich contrasts with accent highlights
- **Technique**: Blend of realism and artistic interpretation

**To generate an actual image**, I would use DALL-E 3 with optimized prompts. The image would be:
- High resolution (1024x1024)
- Artistically composed
- Faithful to your creative vision

*Note: Image generation requires the Pro plan. This is a mock response demonstrating the creative consultation process.*`;
}

/**
 * Tokenize text for streaming simulation
 */
export function tokenize(text: string): string[] {
    // Simple tokenization: split by words and punctuation, preserving whitespace
    const tokens: string[] = [];
    let current = '';

    for (const char of text) {
        if (char === ' ' || char === '\n') {
            if (current) {
                tokens.push(current);
                current = '';
            }
            tokens.push(char);
        } else if (/[.,!?;:]/.test(char)) {
            if (current) {
                tokens.push(current);
                current = '';
            }
            tokens.push(char);
        } else {
            current += char;
        }
    }

    if (current) {
        tokens.push(current);
    }

    return tokens;
}
