/**
 * Mock Images — Sanctum
 * 
 * Mock image generation with placeholder URLs.
 * Uses picsum.photos for random placeholder images.
 */

export interface GeneratedImage {
    id: string;
    url: string;
    prompt: string;
    createdAt: string;
    width: number;
    height: number;
}

export interface GenerationJob {
    id: string;
    prompt: string;
    status: 'pending' | 'generating' | 'complete' | 'error';
    progress: number;
    images: GeneratedImage[];
    startedAt: string;
}

// Generate a mock image URL using picsum
function getMockImageUrl(seed: number, width = 512, height = 512): string {
    return `https://picsum.photos/seed/${seed}/${width}/${height}`;
}

/**
 * Simulate image generation with progress updates
 */
export async function generateMockImages(
    prompt: string,
    count: number = 4,
    onProgress: (progress: number, images: GeneratedImage[]) => void
): Promise<GeneratedImage[]> {
    const jobId = `job-${Date.now()}`;
    const images: GeneratedImage[] = [];

    // Simulate generation time (3-5 seconds total)
    const totalDuration = 3000 + Math.random() * 2000;
    const stepDuration = totalDuration / count;

    for (let i = 0; i < count; i++) {
        // Update progress
        const progress = ((i + 0.5) / count) * 100;
        onProgress(progress, [...images]);

        // Wait for "generation"
        await sleep(stepDuration * 0.7);

        // Add generated image
        const seed = Date.now() + i;
        const image: GeneratedImage = {
            id: `img-${jobId}-${i}`,
            url: getMockImageUrl(seed),
            prompt,
            createdAt: new Date().toISOString(),
            width: 512,
            height: 512,
        };
        images.push(image);

        // Update with new image
        onProgress(((i + 1) / count) * 100, [...images]);

        // Small delay before next
        await sleep(stepDuration * 0.3);
    }

    return images;
}

/**
 * Mock upscale (returns same image with larger dimensions)
 */
export async function upscaleImage(image: GeneratedImage): Promise<GeneratedImage> {
    await sleep(1500 + Math.random() * 1000);

    return {
        ...image,
        id: `${image.id}-upscaled`,
        url: getMockImageUrl(parseInt(image.id.split('-').pop() ?? '0') + 1000, 1024, 1024),
        width: 1024,
        height: 1024,
    };
}

/**
 * Mock variations (returns 4 similar images)
 */
export async function generateVariations(
    image: GeneratedImage,
    onProgress: (progress: number, images: GeneratedImage[]) => void
): Promise<GeneratedImage[]> {
    return generateMockImages(`Variation of: ${image.prompt}`, 4, onProgress);
}

function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}
