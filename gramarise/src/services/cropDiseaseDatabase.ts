export interface CropDiseaseInfo {
  diseaseName: string;
  symptoms: string;
  organicRemedy: string;
  chemicalTreatment: string;
  prevention: string;
  fertilizerRecommendation: string;
}

export interface CropInfo {
  name: string;
  category: string;
  diseases: CropDiseaseInfo[];
}

export const CROP_DISEASE_DATABASE: CropInfo[] = [
  {
    name: 'Tomato',
    category: 'Vegetables',
    diseases: [
      {
        diseaseName: 'Tomato Late Blight',
        symptoms: 'Dark, water-soaked spots on leaves that turn brown/black; white fungal growth forms on leaf undersides under humid conditions.',
        organicRemedy: 'Spraying with fresh compost tea or diluted baking soda solution (1 tbsp/gallon). Use copper octanoate soap.',
        chemicalTreatment: 'Apply Mancozeb, Chlorothalonil, or Metalaxyl-based fungicides immediately.',
        fertilizerRecommendation: 'Avoid excess nitrogen; apply potassium-rich fertilizer (potash) to strengthen cell walls.',
        prevention: 'Space plants for air circulation, use drip irrigation instead of overhead, and remove old crop debris.'
      },
      {
        diseaseName: 'Early Blight',
        symptoms: 'Brown spots with concentric rings (target-like pattern) appearing first on older lower leaves.',
        organicRemedy: 'Prune lower leaves to prevent soil splash; spray neem oil or Bacillus subtilis bio-fungicide.',
        chemicalTreatment: 'Apply copper hydroxide or Chlorothalonil.',
        fertilizerRecommendation: 'Ensure balanced NPK levels; side-dress with composted manure.',
        prevention: 'Rotate crops, clean tools, and mulch the soil around plants.'
      }
    ]
  },
  {
    name: 'Potato',
    category: 'Vegetables',
    diseases: [
      {
        diseaseName: 'Potato Early Blight',
        symptoms: 'Small, dark brown to black spots on leaves, showing concentric rings. Tubers get dark, sunken lesions.',
        organicRemedy: 'Neem oil spray every 7 to 10 days. Apply compost extract.',
        chemicalTreatment: 'Foliar spray of Chlorothalonil or Mancozeb.',
        fertilizerRecommendation: 'Maintain steady potassium and phosphorus levels; avoid excess nitrogen.',
        prevention: 'Use certified disease-free seed tubers, rotate crops, and remove weeds/volunteer potatoes.'
      },
      {
        diseaseName: 'Late Blight',
        symptoms: 'Large, dark green to purple-black water-soaked lesions on leaves. Tubers show dry, reddish-brown rot.',
        organicRemedy: 'Spray copper sulfate mixture (Bordeaux mixture) preventatively.',
        chemicalTreatment: 'Apply Metalaxyl or Cyazofamid fungicides.',
        fertilizerRecommendation: 'Ensure adequate calcium levels using calcium nitrate.',
        prevention: 'Plant resistant cultivars, destroy volunteer potatoes, and avoid overhead watering.'
      }
    ]
  },
  {
    name: 'Rice (Paddy)',
    category: 'Cereals',
    diseases: [
      {
        diseaseName: 'Rice Blast',
        symptoms: 'Spindle-shaped (diamond-shaped) lesions on leaves with reddish-brown borders and gray centers. Can cause broken stems (neck blast).',
        organicRemedy: 'Foliar spray of neem seed kernel extract (NSKE) or Pseudomonas fluorescens formulation.',
        chemicalTreatment: 'Apply Tricyclazole, Azoxystrobin, or Edifenphos.',
        fertilizerRecommendation: 'Avoid excessive nitrogen application; split nitrogen doses and apply silicon.',
        prevention: 'Use blast-resistant varieties, clean field borders, and manage flood levels.'
      },
      {
        diseaseName: 'Bacterial Leaf Blight',
        symptoms: 'Yellow to white wavy stripes along leaf margins, starting from the tip and moving downwards.',
        organicRemedy: 'Spray fresh cow dung extract (20%) or copper oxychloride solution preventatively.',
        chemicalTreatment: 'Apply Streptocycline mixed with Copper Oxychloride.',
        fertilizerRecommendation: 'Maintain optimum NPK balance; avoid top-dressing nitrogen under rainy/stormy weather.',
        prevention: 'Grow resistant varieties, ensure proper field drainage, and sanitize tools.'
      }
    ]
  },
  {
    name: 'Wheat',
    category: 'Cereals',
    diseases: [
      {
        diseaseName: 'Yellow Rust (Stripe Rust)',
        symptoms: 'Yellow to orange-yellow pustules arranged in parallel stripes along the veins of wheat leaves.',
        organicRemedy: 'Use neem oil and bio-fungicides based on Trichoderma viride.',
        chemicalTreatment: 'Spray Propiconazole or Tebuconazole.',
        fertilizerRecommendation: 'Apply balanced potash fertilizer to improve disease resistance.',
        prevention: 'Sow early-season rust-resistant cultivars, avoid late sowing, and eliminate weeds.'
      },
      {
        diseaseName: 'Loose Smut',
        symptoms: 'Grains in the wheat head are replaced by a black, powdery mass of fungal spores.',
        organicRemedy: 'Solar heat treatment of seeds before sowing (soak seeds in water, then dry in hot sun).',
        chemicalTreatment: 'Seed treatment with Carboxin or Carbendazim before sowing.',
        fertilizerRecommendation: 'Ensure balanced soil health with green manuring.',
        prevention: 'Use certified clean seeds and rogue out infected heads immediately.'
      }
    ]
  },
  {
    name: 'Maize (Corn)',
    category: 'Cereals',
    diseases: [
      {
        diseaseName: 'Common Rust',
        symptoms: 'Golden brown, powdery, circular pustules on both upper and lower leaf surfaces.',
        organicRemedy: 'Apply sulfur dust or spray neem oil solutions.',
        chemicalTreatment: 'Apply Pyraclostrobin or Azoxystrobin fungicides if severe.',
        fertilizerRecommendation: 'Ensure adequate phosphorus and potassium levels in the soil.',
        prevention: 'Grow rust-resistant corn hybrids, rotate crops, and clear old corn stalks.'
      },
      {
        diseaseName: 'Turcicum Leaf Blight',
        symptoms: 'Long, elliptical, grayish-green or brown spots on leaves, resembling cigar-shaped lesions.',
        organicRemedy: 'Foliar spray of Trichoderma harzianum or seaweed extract.',
        chemicalTreatment: 'Apply Mancozeb or Zineb.',
        fertilizerRecommendation: 'Ensure adequate potassium levels.',
        prevention: 'Rotate crop with non-grasses and plow under residues after harvest.'
      }
    ]
  },
  {
    name: 'Barley',
    category: 'Cereals',
    diseases: [
      {
        diseaseName: 'Barley Net Blotch',
        symptoms: 'Dark brown net-like patterns appearing on leaves, leading to yellowing and premature leaf death.',
        organicRemedy: 'Apply compost tea foliar sprays; treat seeds with garlic extract.',
        chemicalTreatment: 'Treat seeds with Fluxapyroxad; spray Propiconazole.',
        fertilizerRecommendation: 'Maintain adequate soil potassium and micronutrient levels.',
        prevention: 'Use clean seeds, rotate crops with brassicas, and manage crop residues.'
      }
    ]
  },
  {
    name: 'Oats',
    category: 'Cereals',
    diseases: [
      {
        diseaseName: 'Oat Crown Rust',
        symptoms: 'Bright orange pustules on oat leaf blades, which turn black as winter approaches.',
        organicRemedy: 'Use neem seed oil and apply rich organic compost.',
        chemicalTreatment: 'Foliar fungicide spray with Tebuconazole.',
        fertilizerRecommendation: 'Apply balanced NPK to ensure general crop vigor.',
        prevention: 'Remove buckthorn bushes (alternate host), plant early, and use resistant varieties.'
      }
    ]
  },
  {
    name: 'Sorghum',
    category: 'Cereals',
    diseases: [
      {
        diseaseName: 'Sorghum Anthracnose',
        symptoms: 'Circular to oval spots with straw-colored centers and dark red/black margins on leaves.',
        organicRemedy: 'Sow disease-resistant seed varieties; rotate crops.',
        chemicalTreatment: 'Seed treatment with Thiram or Carbendazim.',
        fertilizerRecommendation: 'Incorporate organic matter; apply zinc sulfate.',
        prevention: 'Plow field deep to bury stubbles and avoid waterlogging.'
      }
    ]
  },
  {
    name: 'Pearl Millet (Bajra)',
    category: 'Cereals',
    diseases: [
      {
        diseaseName: 'Downy Mildew',
        symptoms: 'Leaves turn light green/yellow with white cottony growth on the underside. Infected ears turn into green leafy structures.',
        organicRemedy: 'Soak seeds in bio-control agent Pseudomonas fluorescens solution prior to planting.',
        chemicalTreatment: 'Seed treatment with Metalaxyl-M (Apron XL).',
        fertilizerRecommendation: 'Apply balanced NPK; avoid high nitrogen in moist periods.',
        prevention: 'Practice crop rotation, remove infected plants early, and use certified seeds.'
      }
    ]
  },
  {
    name: 'Finger Millet (Ragi)',
    category: 'Cereals',
    diseases: [
      {
        diseaseName: 'Ragi Blast',
        symptoms: 'Oval spindle-shaped spots on leaves, and blackening of the neck or fingers on the grain head.',
        organicRemedy: 'Seed treatment with Trichoderma viride. Foliar spray of neem oil.',
        chemicalTreatment: 'Spray Carbendazim or Tricyclazole.',
        fertilizerRecommendation: 'Ensure split applications of nitrogen; apply farmyard manure.',
        prevention: 'Plant resistant varieties and sow at recommended spacing.'
      }
    ]
  },
  {
    name: 'Cotton',
    category: 'Cash Crops',
    diseases: [
      {
        diseaseName: 'Boll Rot',
        symptoms: 'Bolls show dark, water-soaked lesions that rot, turn black, and prevent fiber opening.',
        organicRemedy: 'Spray with copper soaps or neem-based oil sprays.',
        chemicalTreatment: 'Apply copper oxychloride or Mancozeb.',
        fertilizerRecommendation: 'Avoid excessive nitrogen; ensure soil is rich in potassium.',
        prevention: 'Adopt proper spacing to allow aeration and control chewing insects.'
      },
      {
        diseaseName: 'Bacterial Blight',
        symptoms: 'Angular, water-soaked spots on leaves (angular leaf spot), turning brown/black.',
        organicRemedy: 'Seed treatment with hot water (56°C for 10 min) or bio-agents.',
        chemicalTreatment: 'Seed treatment with Streptocycline.',
        fertilizerRecommendation: 'Apply balanced fertilizer containing sulfur.',
        prevention: 'Remove infected cotton stubbles and cultivate resistant hybrids.'
      }
    ]
  },
  {
    name: 'Sugarcane',
    category: 'Cash Crops',
    diseases: [
      {
        diseaseName: 'Red Rot',
        symptoms: 'Internal stalk tissues turn red with white transverse bands; leaves dry out from the tips.',
        organicRemedy: 'Use disease-free seed setts; treat setts with hot water (50°C for 2 hours).',
        chemicalTreatment: 'Dip setts in Carbendazim solution before planting.',
        fertilizerRecommendation: 'Apply potash and avoid excess nitrogen; add Trichoderma-enriched compost.',
        prevention: 'Practice crop rotation for 2-3 years, avoid waterlogging, and select resistant cultivars.'
      }
    ]
  },
  {
    name: 'Soybean',
    category: 'Legumes',
    diseases: [
      {
        diseaseName: 'Soybean Rust',
        symptoms: 'Small, yellowish-brown lesions on the lower leaf surface, turning brown/gray; premature leaf drop.',
        organicRemedy: 'Apply sulfur-based organic sprays or copper soaps.',
        chemicalTreatment: 'Spray Triazole or Strobilurin fungicides.',
        fertilizerRecommendation: 'Maintain optimal soil pH (6.0-6.5); apply molybdenum seed treatment.',
        prevention: 'Plant early to avoid peak rust season and clear alternate hosts.'
      }
    ]
  },
  {
    name: 'Groundnut (Peanut)',
    category: 'Legumes',
    diseases: [
      {
        diseaseName: 'Tikka Leaf Spot',
        symptoms: 'Circular dark brown spots on leaves with bright yellow halos, causing premature leaf shedding.',
        organicRemedy: 'Foliar spray of NSKE (Neem Seed Kernel Extract) or garlic juice.',
        chemicalTreatment: 'Apply Carbendazim or Mancozeb.',
        fertilizerRecommendation: 'Apply gypsum to provide calcium for pod development.',
        prevention: 'Rotate groundnut with sorghum or maize, and burn plant debris after harvest.'
      }
    ]
  },
  {
    name: 'Mustard',
    category: 'Cash Crops',
    diseases: [
      {
        diseaseName: 'White Rust',
        symptoms: 'White, shiny, pustules on the undersides of leaves and deformities in the flower stems.',
        organicRemedy: 'Spray with garlic extract or copper hydroxide.',
        chemicalTreatment: 'Apply Metalaxyl or Mancozeb.',
        fertilizerRecommendation: 'Add sulfur fertilizers (gypsum or single superphosphate).',
        prevention: 'Destroy mustard weed hosts and plant resistant varieties.'
      }
    ]
  },
  {
    name: 'Sunflower',
    category: 'Cash Crops',
    diseases: [
      {
        diseaseName: 'Powdery Mildew',
        symptoms: 'White, powdery fungal patches on upper surfaces of leaves, leading to drying and leaf drop.',
        organicRemedy: 'Spray wettable sulfur or neem seed oil.',
        chemicalTreatment: 'Spray Dinocap or Carbendazim.',
        fertilizerRecommendation: 'Apply adequate potassium to boost plant immunity.',
        prevention: 'Space plants to allow plenty of sunlight and air flow.'
      }
    ]
  },
  {
    name: 'Chickpea (Bengal Gram)',
    category: 'Legumes',
    diseases: [
      {
        diseaseName: 'Fusarium Wilt',
        symptoms: 'Leaves turn dull green, droop, and yellow; stems show brown discoloration inside when split.',
        organicRemedy: 'Seed treatment with Trichoderma harzianum; grow mustard in rotation.',
        chemicalTreatment: 'Seed treatment with Carbendazim + Thiram.',
        fertilizerRecommendation: 'Incorporate organic manure; apply zinc sulfate.',
        prevention: 'Practice deep summer plowing, crop rotation, and avoid planting in fields with history of wilt.'
      }
    ]
  },
  {
    name: 'Pigeon Pea (Red Gram)',
    category: 'Legumes',
    diseases: [
      {
        diseaseName: 'Sterility Mosaic Disease',
        symptoms: 'Leaves exhibit light green and yellow mosaic patches, become smaller, and plants fail to produce flowers.',
        organicRemedy: 'Remove and burn infected plants. Control the vector mite using neem oil.',
        chemicalTreatment: 'Spray Fenazaquin or Dicofol to control the vector mites.',
        fertilizerRecommendation: 'Ensure balanced fertilization with sulfur and zinc.',
        prevention: 'Grow resistant pigeon pea varieties and remove vector breeding sites.'
      }
    ]
  },
  {
    name: 'Green Gram (Mung Bean)',
    category: 'Legumes',
    diseases: [
      {
        diseaseName: 'Yellow Mosaic Virus',
        symptoms: 'Leaves develop bright yellow spots which quickly expand, turning the entire leaf yellow.',
        organicRemedy: 'Spray neem seed kernel extract (NSKE) to control whiteflies (vector).',
        chemicalTreatment: 'Spray Dimethoate or Imidacloprid to suppress vector whiteflies.',
        fertilizerRecommendation: 'Incorporate farmyard manure; apply sulfur.',
        prevention: 'Sow resistant cultivars and pull out infected plants early.'
      }
    ]
  },
  {
    name: 'Black Gram (Urad Gram)',
    category: 'Legumes',
    diseases: [
      {
        diseaseName: 'Powdery Mildew',
        symptoms: 'White powdery patches on leaves, stems, and pods, turning grayish-brown later.',
        organicRemedy: 'Spray with NSKE (5%) or Eucalyptus leaf extract.',
        chemicalTreatment: 'Spray Carbendazim or Propiconazole.',
        fertilizerRecommendation: 'Apply balanced NPK; avoid high nitrogen levels.',
        prevention: 'Early sowing and keeping fields free of volunteer legumes.'
      }
    ]
  },
  {
    name: 'Lentil (Masoor)',
    category: 'Legumes',
    diseases: [
      {
        diseaseName: 'Lentil Rust',
        symptoms: 'Small, circular, yellowish-brown pustules on both leaf surfaces and stems, turning dark brown.',
        organicRemedy: 'Spray copper oxychloride preventatively; clear wild legumes.',
        chemicalTreatment: 'Apply Mancozeb or Hexaconazole.',
        fertilizerRecommendation: 'Ensure adequate phosphorus application.',
        prevention: 'Use crop rotation, clean seeds, and avoid high-density sowing.'
      }
    ]
  },
  {
    name: 'Banana',
    category: 'Fruits',
    diseases: [
      {
        diseaseName: 'Panama Wilt (Fusarium)',
        symptoms: 'Lower leaves yellow from margins, bend downwards at petioles, forming a skirt around pseudostem.',
        organicRemedy: 'Soil application of Trichoderma viride. Burn infected stems in isolation.',
        chemicalTreatment: 'Inject Carbendazim solution into pseudostem.',
        fertilizerRecommendation: 'Apply organic potash (wood ash) and avoid nitrogen surplus.',
        prevention: 'Cultivate tissue culture plants and apply lime to adjust soil pH.'
      },
      {
        diseaseName: 'Sigatoka Leaf Spot',
        symptoms: 'Dark brown oval spots on leaves with grayish centers, running parallel to leaf veins.',
        organicRemedy: 'Prune infected leaves and spray mineral oil/neem oil.',
        chemicalTreatment: 'Spray Propiconazole or Carbendazim.',
        fertilizerRecommendation: 'Maintain high potash supply to promote leaf vigor.',
        prevention: 'Ensure proper drainage and plant at wider spacing.'
      }
    ]
  },
  {
    name: 'Mango',
    category: 'Fruits',
    diseases: [
      {
        diseaseName: 'Mango Anthracnose',
        symptoms: 'Dark brown to black spots on leaves, flowers, and fruit; causes fruit drop and rotting during storage.',
        organicRemedy: 'Prune dead twigs; spray with copper oxychloride.',
        chemicalTreatment: 'Spray Carbendazim or Mancozeb during flowering stage.',
        fertilizerRecommendation: 'Apply micro-nutrients like Boron, Zinc, and Manganese.',
        prevention: 'Destroy diseased fallen leaves and keep tree canopy open by pruning.'
      }
    ]
  },
  {
    name: 'Apple',
    category: 'Fruits',
    diseases: [
      {
        diseaseName: 'Apple Scab',
        symptoms: 'Olive-green to brown velvety spots on leaves; fruit develops brown, corky, cracked patches.',
        organicRemedy: 'Apply sulfur dust preventatively. Spray with seaweed extract.',
        chemicalTreatment: 'Spray Captan, Mancozeb, or Difenoconazole.',
        fertilizerRecommendation: 'Apply calcium nitrate in early spring; ensure optimal nitrogen.',
        prevention: 'Prune branches to let light in, and rake/burn fallen leaves in autumn.'
      }
    ]
  },
  {
    name: 'Grapevines',
    category: 'Fruits',
    diseases: [
      {
        diseaseName: 'Downy Mildew of Grape',
        symptoms: 'Yellow-green spots (oilspots) on upper leaf surface, followed by white cottony growth underneath.',
        organicRemedy: 'Spray Bordeaux mixture or copper oxychloride solution.',
        chemicalTreatment: 'Apply Metalaxyl or Cymoxanil.',
        fertilizerRecommendation: 'Add organic compost enriched with potassium.',
        prevention: 'Remove lower foliage to allow ventilation and prune vine canopy.'
      }
    ]
  },
  {
    name: 'Citrus (Lemon/Orange)',
    category: 'Fruits',
    diseases: [
      {
        diseaseName: 'Citrus Canker',
        symptoms: 'Raised, brownish, corky lesions with oily yellow halos on leaves, twigs, and fruit.',
        organicRemedy: 'Prune affected twigs and spray copper-based soap/Bordeaux mixture.',
        chemicalTreatment: 'Spray Streptocycline mixed with Copper Oxychloride.',
        fertilizerRecommendation: 'Apply balanced micronutrients (zinc, iron, boron).',
        prevention: 'Grow windbreaks around orchards and select disease-free nursery stock.'
      }
    ]
  },
  {
    name: 'Papaya',
    category: 'Fruits',
    diseases: [
      {
        diseaseName: 'Papaya Ring Spot Virus',
        symptoms: 'Mosaic mottling on leaves, leaf distortion (shoestring effect), and dark green rings on fruits.',
        organicRemedy: 'Uproot and burn infected trees immediately. Spray neem oil to control aphid vectors.',
        chemicalTreatment: 'Spray Dimethoate to suppress aphid vector populations.',
        fertilizerRecommendation: 'Provide high-quality organic manure and micronutrient mixes.',
        prevention: 'Avoid planting papaya near cucurbits and grow vector-barrier crops.'
      }
    ]
  },
  {
    name: 'Guava',
    category: 'Fruits',
    diseases: [
      {
        diseaseName: 'Guava Wilt',
        symptoms: 'Yellowing and drop of leaves, dry branches, followed by sudden wilting of the entire tree.',
        organicRemedy: 'Soil application of Trichoderma harzianum; add organic manure.',
        chemicalTreatment: 'Drench soil with Carbendazim around the root zone.',
        fertilizerRecommendation: 'Add zinc sulfate and organic compost.',
        prevention: 'Maintain proper soil aeration and avoid root damage during inter-culture operations.'
      }
    ]
  },
  {
    name: 'Pomegranate',
    category: 'Fruits',
    diseases: [
      {
        diseaseName: 'Bacterial Blight (Oily Spot)',
        symptoms: 'Water-soaked black oily spots on leaves, branches, and fruits, leading to cracking of fruit.',
        organicRemedy: 'Prune infected twigs and paint cut ends with copper paste.',
        chemicalTreatment: 'Spray Streptocycline mixed with Bronopol and Copper Oxychloride.',
        fertilizerRecommendation: 'Apply organic manure and recommend potash-rich nutrition.',
        prevention: 'Sanitize tools and restrict movement of tools from infected to healthy orchards.'
      }
    ]
  },
  {
    name: 'Coconut',
    category: 'Fruits',
    diseases: [
      {
        diseaseName: 'Bud Rot',
        symptoms: 'Rotting of the terminal bud, yellowing of younger leaves, which droop and fall off.',
        organicRemedy: 'Apply Bordeaux paste to the cut surface after cleaning the crown.',
        chemicalTreatment: 'Apply Copper Oxychloride or Mancozeb to the crown.',
        fertilizerRecommendation: 'Apply balanced fertilizers containing Boron, Magnesium, and Potash.',
        prevention: 'Perform crown cleaning annually and keep palms clear of climbers.'
      }
    ]
  },
  {
    name: 'Areca Nut',
    category: 'Fruits',
    diseases: [
      {
        diseaseName: 'Koleroga (Mahali/Fruit Rot)',
        symptoms: 'Water-soaked lesions on nuts, leading to shedding of immature nuts and rotting of crowns.',
        organicRemedy: 'Spray Bordeaux mixture (1%) prior to monsoon onset.',
        chemicalTreatment: 'Apply Metalaxyl-M or Copper Oxychloride.',
        fertilizerRecommendation: 'Apply dolomite to acidic soils; provide balanced NPK.',
        prevention: 'Clear fallen nuts from the basin and construct proper drainage.'
      }
    ]
  },
  {
    name: 'Coffee',
    category: 'Cash Crops',
    diseases: [
      {
        diseaseName: 'Coffee Leaf Rust',
        symptoms: 'Powdery, orange-yellow spots on the underside of leaves; heavy leaf drop and yield decline.',
        organicRemedy: 'Apply copper hydroxide preventive sprays.',
        chemicalTreatment: 'Spray Triadimefon or Hexaconazole.',
        fertilizerRecommendation: 'Apply balanced NPK fertilizer with calcium and magnesium.',
        prevention: 'Grow coffee under moderate shade, prune branches, and use rust-resistant cultivars.'
      }
    ]
  },
  {
    name: 'Tea',
    category: 'Cash Crops',
    diseases: [
      {
        diseaseName: 'Blister Blight',
        symptoms: 'Translucent, pale yellow spots on leaves that turn into white, blister-like structures.',
        organicRemedy: 'Spray copper hydroxide preventative solutions.',
        chemicalTreatment: 'Apply Hexaconazole or Propiconazole.',
        fertilizerRecommendation: 'Maintain adequate potash supply; apply zinc sulfate.',
        prevention: 'Ensure proper pruning schedules and weed management for low humidity.'
      }
    ]
  },
  {
    name: 'Cardamom',
    category: 'Spices & Tubers',
    diseases: [
      {
        diseaseName: 'Katte Disease (Mosaic)',
        symptoms: 'Light green mosaic stripes on leaves; stunted growth and reduced tillering.',
        organicRemedy: 'Uproot and destroy infected plants immediately. Control aphid vector using neem oil.',
        chemicalTreatment: 'Spray Dimethoate or Quinalphos to control aphids.',
        fertilizerRecommendation: 'Apply balanced organic manure.',
        prevention: 'Use healthy planting materials and maintain isolation from old plantations.'
      }
    ]
  },
  {
    name: 'Black Pepper',
    category: 'Spices & Tubers',
    diseases: [
      {
        diseaseName: 'Foot Rot (Quick Wilt)',
        symptoms: 'Dark water-soaked lesions on stems near soil, leading to sudden wilting and leaf drop.',
        organicRemedy: 'Soil application of Trichoderma viride; spray Bordeaux mixture.',
        chemicalTreatment: 'Apply Metalaxyl-MZ or drench soil with copper oxychloride.',
        fertilizerRecommendation: 'Provide farmyard manure and neem cake.',
        prevention: 'Provide shade and proper drainage; avoid damage to root systems during weeding.'
      }
    ]
  },
  {
    name: 'Ginger',
    category: 'Spices & Tubers',
    diseases: [
      {
        diseaseName: 'Soft Rot',
        symptoms: 'Yellowing of leaves, followed by rotting of rhizomes which emit a foul smell.',
        organicRemedy: 'Seed rhizome treatment with Trichoderma viride. Ensure excellent drainage.',
        chemicalTreatment: 'Treat seed rhizomes with Metalaxyl; drench soil with Copper Oxychloride.',
        fertilizerRecommendation: 'Apply well-rotted farmyard manure, rock phosphate, and wood ash.',
        prevention: 'Use disease-free seed rhizomes and practice crop rotation.'
      }
    ]
  },
  {
    name: 'Turmeric',
    category: 'Spices & Tubers',
    diseases: [
      {
        diseaseName: 'Leaf Spot',
        symptoms: 'Elliptical brown spots with gray centers on leaves, coalescing to dry up leaf blades.',
        organicRemedy: 'Spray with neem oil or copper oxychloride solution.',
        chemicalTreatment: 'Spray Mancozeb or Carbendazim.',
        fertilizerRecommendation: 'Provide balanced potash fertilizer.',
        prevention: 'Clean crop residue after harvest and treat seed rhizomes prior to sowing.'
      }
    ]
  },
  {
    name: 'Onion',
    category: 'Vegetables',
    diseases: [
      {
        diseaseName: 'Purple Blotch',
        symptoms: 'Small, water-soaked spots on leaves that turn purple with concentric rings and yellow margins.',
        organicRemedy: 'Spray neem oil or sulfur-based sprays.',
        chemicalTreatment: 'Apply Mancozeb or Copper Oxychloride.',
        fertilizerRecommendation: 'Apply adequate potassium and sulfur.',
        prevention: 'Rotate crops, manage weeds, and avoid overhead sprinkler watering.'
      }
    ]
  },
  {
    name: 'Garlic',
    category: 'Spices & Tubers',
    diseases: [
      {
        diseaseName: 'Garlic Rust',
        symptoms: 'Small, orange-red spots (pustules) on garlic leaves, leading to leaf yellowing and death.',
        organicRemedy: 'Spray garlic extract or copper-based soaps.',
        chemicalTreatment: 'Apply Azoxystrobin or Tebuconazole.',
        fertilizerRecommendation: 'Incorporate well-aged compost and potash.',
        prevention: 'Space plants appropriately to limit foliar humidity.'
      }
    ]
  },
  {
    name: 'Chilli (Pepper)',
    category: 'Vegetables',
    diseases: [
      {
        diseaseName: 'Damping Off',
        symptoms: 'Seedlings fall over and rot at the soil level; common in wet nursery beds.',
        organicRemedy: 'Sow seeds in raised beds; treat seeds with Trichoderma viride.',
        chemicalTreatment: 'Drench nursery bed with Copper Oxychloride.',
        fertilizerRecommendation: 'Apply balanced compost; avoid high nitrogen in nursery.',
        prevention: 'Avoid overwatering, use sterilized soil, and ensure proper drainage.'
      },
      {
        diseaseName: 'Anthracnose (Dieback)',
        symptoms: 'Necrosis of twigs starting from the tip; circular sunken spots on mature chilli fruits.',
        organicRemedy: 'Collect and burn infected twigs. Spray neem seed extract.',
        chemicalTreatment: 'Spray Mancozeb or Difenoconazole.',
        fertilizerRecommendation: 'Ensure adequate potash levels.',
        prevention: 'Use clean seed and spray copper oxychloride at flowering stage.'
      }
    ]
  },
  {
    name: 'Brinjal (Eggplant)',
    category: 'Vegetables',
    diseases: [
      {
        diseaseName: 'Phomopsis Blight',
        symptoms: 'Dark brown spots on leaves; fruit shows soft, watery, sunken brown spots that rot.',
        organicRemedy: 'Clean seeds, remove infected debris, and spray copper sulfate.',
        chemicalTreatment: 'Apply Carbendazim or Mancozeb.',
        fertilizerRecommendation: 'Provide balanced NPK and micro-nutrients.',
        prevention: 'Grow resistant varieties and rotate brinjal with legumes or cereals.'
      }
    ]
  },
  {
    name: 'Okra (Lady Finger)',
    category: 'Vegetables',
    diseases: [
      {
        diseaseName: 'Yellow Vein Mosaic Virus',
        symptoms: 'Veins of leaves turn bright yellow, followed by complete yellowing of leaves and distorted yellow pods.',
        organicRemedy: 'Prune infected plants. Spray NSKE to control whiteflies (vector).',
        chemicalTreatment: 'Spray Imidacloprid or Acetamiprid to control whitefly vector.',
        fertilizerRecommendation: 'Add vermicompost and neem cake to soil.',
        prevention: 'Cultivate resistant varieties and keep field borders weed-free.'
      }
    ]
  },
  {
    name: 'Cabbage',
    category: 'Vegetables',
    diseases: [
      {
        diseaseName: 'Black Rot',
        symptoms: 'V-shaped yellow lesions starting from leaf margins, pointing inwards; leaf veins turn black.',
        organicRemedy: 'Hot water treatment of seeds (50°C for 25 min). Spray copper soaps.',
        chemicalTreatment: 'Spray Streptocycline or Copper Oxychloride.',
        fertilizerRecommendation: 'Add calcium-rich fertilizers; ensure balanced NPK.',
        prevention: 'Practice crop rotation for 3 years, control cruciferous weeds, and avoid working in wet fields.'
      }
    ]
  },
  {
    name: 'Cauliflower',
    category: 'Vegetables',
    diseases: [
      {
        diseaseName: 'Clubroot',
        symptoms: 'Stunted plant growth, wilting during hot days, and swollen, distorted, club-like roots.',
        organicRemedy: 'Apply lime to soil to maintain high pH (above 7.2). Rotate crops.',
        chemicalTreatment: 'Apply Cyazofamid or Fluazinam to transplant holes.',
        fertilizerRecommendation: 'Provide calcium and boron.',
        prevention: 'Sanitize equipment and ensure excellent drainage.'
      }
    ]
  },
  {
    name: 'Carrot',
    category: 'Vegetables',
    diseases: [
      {
        diseaseName: 'Leaf Blight (Alternaria)',
        symptoms: 'Dark brown spots with yellow halos on leaf margins, making foliage look scorched.',
        organicRemedy: 'Use neem oil spray. Avoid handling wet leaves.',
        chemicalTreatment: 'Spray Chlorothalonil or Azoxystrobin.',
        fertilizerRecommendation: 'Apply potassium and organic compost; avoid nitrogen abundance.',
        prevention: 'Select resistant seeds and plow deeply to bury old leaf residues.'
      }
    ]
  },
  {
    name: 'Radish',
    category: 'Vegetables',
    diseases: [
      {
        diseaseName: 'Alternaria Blight',
        symptoms: 'Concentric dark spots on leaves, stems, and seed pods, causing leaves to drop.',
        organicRemedy: 'Spray with copper soaps or garlic juice extract.',
        chemicalTreatment: 'Apply Mancozeb or Ziram.',
        fertilizerRecommendation: 'Apply balanced NPK prior to sowing.',
        prevention: 'Plant healthy seeds and clean fields of crop residues.'
      }
    ]
  },
  {
    name: 'Spinach',
    category: 'Vegetables',
    diseases: [
      {
        diseaseName: 'Downy Mildew of Spinach',
        symptoms: 'Yellow spots on upper leaf surfaces with purple-gray fuzzy mold on leaf undersides.',
        organicRemedy: 'Spray with copper fungicides. Grow in raised beds.',
        chemicalTreatment: 'Apply Metalaxyl or Azoxystrobin.',
        fertilizerRecommendation: 'Apply balanced compost; avoid high moisture.',
        prevention: 'Plant resistant varieties and rotate with non-leafy crops.'
      }
    ]
  },
  {
    name: 'Fenugreek (Methi)',
    category: 'Vegetables',
    diseases: [
      {
        diseaseName: 'Powdery Mildew of Fenugreek',
        symptoms: 'White powdery patches on leaves and stems, turning brown.',
        organicRemedy: 'Spray wettable sulfur or neem oil solution.',
        chemicalTreatment: 'Apply Carbendazim or Hexaconazole.',
        fertilizerRecommendation: 'Ensure soil is well-drained and fertilized with phosphorus.',
        prevention: 'Plant at moderate density and avoid overhead watering.'
      }
    ]
  },
  {
    name: 'Coriander',
    category: 'Vegetables',
    diseases: [
      {
        diseaseName: 'Stem Gall',
        symptoms: 'Tumor-like swellings (galls) on stems, leaves, and flower heads, distorting coriander growth.',
        organicRemedy: 'Seed treatment with Trichoderma viride. Avoid waterlogging.',
        chemicalTreatment: 'Spray Hexaconazole or Carbendazim.',
        fertilizerRecommendation: 'Incorporate organic manure and zinc.',
        prevention: 'Use clean seeds, practice crop rotation, and avoid sowing in wet soils.'
      }
    ]
  },
  {
    name: 'Bitter Gourd',
    category: 'Vegetables',
    diseases: [
      {
        diseaseName: 'Powdery Mildew of Bitter Gourd',
        symptoms: 'White powdery growth on both leaf surfaces, causing leaves to yellow and shrivel.',
        organicRemedy: 'Spray neem seed kernel extract or baking soda solution.',
        chemicalTreatment: 'Spray Dinocap or Carbendazim.',
        fertilizerRecommendation: 'Maintain adequate potash supply.',
        prevention: 'Prune old leaves and grow on trellises for better air circulation.'
      }
    ]
  },
  {
    name: 'Bottle Gourd',
    category: 'Vegetables',
    diseases: [
      {
        diseaseName: 'Downy Mildew of Gourd',
        symptoms: 'Angular yellow spots on leaves bounded by veins, showing purplish mold underneath.',
        organicRemedy: 'Spray Bordeaux mixture or copper soap solution.',
        chemicalTreatment: 'Apply Mancozeb or Cymoxanil.',
        fertilizerRecommendation: 'Apply balanced organic manure.',
        prevention: 'Avoid overhead watering and rotate crops with pulses.'
      }
    ]
  },
  {
    name: 'Pumpkin',
    category: 'Vegetables',
    diseases: [
      {
        diseaseName: 'Gummy Stem Blight',
        symptoms: 'Water-soaked lesions on stems, which exude a reddish-brown gummy fluid.',
        organicRemedy: 'Spray copper oxychloride; rotate with grasses.',
        chemicalTreatment: 'Apply Chlorothalonil or Thiophanate-methyl.',
        fertilizerRecommendation: 'Apply balanced NPK; avoid excessive nitrogen.',
        prevention: 'Manage weeds and dispose of crop residues after harvest.'
      }
    ]
  },
  {
    name: 'Watermelon',
    category: 'Fruits',
    diseases: [
      {
        diseaseName: 'Fusarium Wilt of Watermelon',
        symptoms: 'Vines wilt suddenly from the tips, starting on one side of the plant; root system shows browning.',
        organicRemedy: 'Soil application of Trichoderma viride; grow in crop rotation with rice.',
        chemicalTreatment: 'Drench soil with Carbendazim solution.',
        fertilizerRecommendation: 'Ensure high potassium-to-nitrogen ratio; apply well-rotted compost.',
        prevention: 'Use grafted watermelon plants and avoid over-watering.'
      }
    ]
  },
  {
    name: 'Muskmelon',
    category: 'Fruits',
    diseases: [
      {
        diseaseName: 'Powdery Mildew',
        symptoms: 'White powdery spots on leaves and vines, making fruits small and sunburned.',
        organicRemedy: 'Spray with potassium bicarbonate or neem seed kernel extract.',
        chemicalTreatment: 'Apply Propiconazole or Hexaconazole.',
        fertilizerRecommendation: 'Provide potassium and phosphorus.',
        prevention: 'Adopt trellis farming to reduce soil contact and leaf humidity.'
      }
    ]
  },
  {
    name: 'Rubber',
    category: 'Cash Crops',
    diseases: [
      {
        diseaseName: 'Abnormal Leaf Fall',
        symptoms: 'Water-soaked lesions on leaves, leading to heavy leaf fall during monsoon seasons.',
        organicRemedy: 'Apply Bordeaux paste to tapping panels and spray copper oxychloride preventatively.',
        chemicalTreatment: 'Foliar application of copper oxychloride mixed with agricultural spray oil.',
        fertilizerRecommendation: 'Apply rock phosphate and potassium chloride.',
        prevention: 'Prune shade trees near plantation and choose resistant clones.'
      }
    ]
  }
];
