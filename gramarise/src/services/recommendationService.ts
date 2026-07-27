export interface Recommendation {
  diseaseName: string;
  treatment: string;
  organicRemedy: string;
  fertilizerRecommendation: string;
  prevention: string;
}

export const getRecommendationForClass = (className: string): Recommendation => {
  const recommendations: { [key: string]: Recommendation } = {
    'Tomato - Late Blight': {
      diseaseName: 'Tomato Late Blight',
      treatment: 'Apply copper-based fungicides immediately. Prune affected leaves.',
      organicRemedy: 'Spraying with compost tea or dilute baking soda solution.',
      fertilizerRecommendation: 'Avoid excess nitrogen; apply potassium-rich fertilizer to boost cell wall strength.',
      prevention: 'Ensure proper spacing for air circulation and use drip irrigation instead of overhead watering.'
    },
    'Healthy Tomato': {
      diseaseName: 'Healthy Tomato Leaf',
      treatment: 'No treatment required. The foliage is clean.',
      organicRemedy: 'Continue standard organic mulching and add vermicompost.',
      fertilizerRecommendation: 'Apply balanced NPK fertilizer (e.g., 10-10-10) during active flowering.',
      prevention: 'Keep watering at the base of the plant to prevent foliar humidity and mold.'
    },
    'Potato - Early Blight': {
      diseaseName: 'Potato Early Blight',
      treatment: 'Apply chlorothalonil or copper fungicides at the first sign of spots.',
      organicRemedy: 'Neem oil spray every 7-14 days.',
      fertilizerRecommendation: 'Maintain balanced NPK feeding; ensure crop is not under nutrient stress.',
      prevention: 'Rotate crops annually. Remove all plant debris after harvesting.'
    },
    'Healthy Potato': {
      diseaseName: 'Healthy Potato Leaf',
      treatment: 'No treatment required.',
      organicRemedy: 'Maintain good crop health with well-decomposed manure.',
      fertilizerRecommendation: 'Apply potassium-rich fertilizer (potash) during tuber bulking.',
      prevention: 'Ensure proper soil drainage to prevent root rot.'
    },
    'Rice - Blast Disease': {
      diseaseName: 'Rice Blast Disease',
      treatment: 'Use tricyclazole or azoxystrobin fungicides.',
      organicRemedy: 'Use garlic extract spray or bio-fungicide Pseudomonas fluorescens.',
      fertilizerRecommendation: 'Reduce nitrogen fertilizers; apply silicon to strengthen leaf tissue.',
      prevention: 'Plant resistant crop varieties and keep water levels regulated.'
    },
    'Healthy Rice': {
      diseaseName: 'Healthy Rice Leaf',
      treatment: 'No treatment required.',
      organicRemedy: 'Keep irrigation water flow clean and free of contamination.',
      fertilizerRecommendation: 'Apply urea in split doses during the active tillering stage.',
      prevention: 'Maintain recommended plant spacing and use certified weed-free seeds.'
    },
    'Corn - Common Rust': {
      diseaseName: 'Corn Common Rust',
      treatment: 'Fungicides are rarely necessary unless infection is severe and occurs early.',
      organicRemedy: 'Dusting with sulfur powder or using neem oil.',
      fertilizerRecommendation: 'Maintain adequate soil potash and phosphorus levels.',
      prevention: 'Plant rust-resistant hybrids. Clean farming implements after working in infected fields.'
    },
    'Healthy Corn': {
      diseaseName: 'Healthy Corn Leaf',
      treatment: 'No treatment required.',
      organicRemedy: 'Mulch with organic straw to retain moisture.',
      fertilizerRecommendation: 'Apply nitrogen-rich fertilizer in early growth stages.',
      prevention: 'Keep soil well aerated and rotate with legumes.'
    },
    'Apple Scab': {
      diseaseName: 'Apple Scab (Fungal Infection)',
      treatment: 'Apply copper-based or lime-sulfur fungicides during bud break.',
      organicRemedy: 'Spray with garlic extract or diluted baking soda solution.',
      fertilizerRecommendation: 'Apply calcium nitrate to strengthen leaf tissue and cell structure.',
      prevention: 'Rake and destroy fallen leaves in autumn to prevent spore overwintering.'
    },
    'Healthy Apple': {
      diseaseName: 'Healthy Apple Leaf',
      treatment: 'No treatment required. The foliage is clean.',
      organicRemedy: 'Continue standard organic mulching.',
      fertilizerRecommendation: 'Apply standard balanced compost in early spring.',
      prevention: 'Prune regularly to ensure sun penetration and air circulation.'
    }
  };

  return recommendations[className] || {
    diseaseName: className,
    treatment: 'Consult a local agronomist for detailed treatment.',
    organicRemedy: 'Apply neem oil solution as a general organic control.',
    fertilizerRecommendation: 'Use balanced organic compost.',
    prevention: 'Rotate crops and sanitize farming tools.'
  };
};
