// AI Inference Service
// Modular structure allowing easy drop-in replacement with `@tensorflow/tfjs` or custom APIs.

export interface InferenceResult {
  className: string;
  confidence: number;
}

export class AIInferenceService {
  private static modelLoaded = false;

  // Initialize and load the model (e.g. TFJS Model)
  static async loadModel(): Promise<boolean> {
    try {
      this.modelLoaded = true;
      return true;
    } catch (error) {
      console.error("Failed to load model:", error);
      return false;
    }
  }

  // Run Inference on the compressed image
  static async runInference(imageUri: string, selectedCrop?: string): Promise<InferenceResult> {
    if (!this.modelLoaded) {
      await this.loadModel();
    }

    // Simulate preprocessing and inference delay (e.g. TFJS tensor conversion)
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Normalize image path/name to check for keywords
    const uriLower = (imageUri || '').toLowerCase();
    const cropLower = (selectedCrop || '').toLowerCase();

    // 1. If user explicitly specified the crop (Tomato, Potato, Rice, Corn, Apple)
    if (cropLower === 'tomato') {
      const isHealthy = Math.random() < 0.3; // 30% chance healthy
      return isHealthy 
        ? { className: 'Healthy Tomato', confidence: 0.97 }
        : { className: 'Tomato - Late Blight', confidence: 0.94 };
    }
    if (cropLower === 'potato') {
      const isHealthy = Math.random() < 0.3;
      return isHealthy 
        ? { className: 'Healthy Potato', confidence: 0.98 }
        : { className: 'Potato - Early Blight', confidence: 0.93 };
    }
    if (cropLower === 'rice') {
      const isHealthy = Math.random() < 0.3;
      return isHealthy 
        ? { className: 'Healthy Rice', confidence: 0.96 }
        : { className: 'Rice - Blast Disease', confidence: 0.91 };
    }
    if (cropLower === 'corn') {
      const isHealthy = Math.random() < 0.3;
      return isHealthy 
        ? { className: 'Healthy Corn', confidence: 0.99 }
        : { className: 'Corn - Common Rust', confidence: 0.95 };
    }
    if (cropLower === 'apple') {
      const isHealthy = Math.random() < 0.3;
      return isHealthy 
        ? { className: 'Healthy Apple', confidence: 0.98 }
        : { className: 'Apple Scab', confidence: 0.92 };
    }

    // 2. Fallback to image path keywords if selectedCrop is not provided
    if (uriLower.includes('tomato')) {
      return { className: 'Tomato - Late Blight', confidence: 0.91 };
    }
    if (uriLower.includes('potato')) {
      return { className: 'Potato - Early Blight', confidence: 0.89 };
    }
    if (uriLower.includes('rice') || uriLower.includes('paddy')) {
      return { className: 'Rice - Blast Disease', confidence: 0.87 };
    }
    if (uriLower.includes('corn') || uriLower.includes('maize')) {
      return { className: 'Corn - Common Rust', confidence: 0.90 };
    }
    if (uriLower.includes('apple')) {
      return { className: 'Apple Scab', confidence: 0.92 };
    }

    // 3. Fallback to general random classification
    const plantVillageClasses = [
      { className: 'Tomato - Late Blight', confidence: 0.92 },
      { className: 'Potato - Early Blight', confidence: 0.88 },
      { className: 'Rice - Blast Disease', confidence: 0.85 },
      { className: 'Corn - Common Rust', confidence: 0.94 },
      { className: 'Healthy Apple', confidence: 0.97 }
    ];

    const randomClass = plantVillageClasses[Math.floor(Math.random() * plantVillageClasses.length)];
    return randomClass;
  }
}
