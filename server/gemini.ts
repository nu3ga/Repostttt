import { GoogleGenAI, Type } from "@google/genai";
import { Question, QuestionType } from "@shared/types";

const API_KEY = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({ apiKey: API_KEY });

const NEURAL_DATABASE: Omit<Question, 'audioBuffer'>[] = [
  {
    id: 't1',
    type: QuestionType.TEXT,
    text: "Ko datoru arhitektūrā nozīmē saīsinājums 'GPU'?",
    options: ["Vispārējais procesors (General Processing Unit)", "Grafiskais procesors (Graphics Processing Unit)", "Globālās pozicionēšanas bloks", "Grafiskās veiktspējas utilīta"],
    correctAnswerIndex: 1,
    visualPrompt: "gpu",
    visualHeaderUrl: "https://images.unsplash.com/photo-1591405351990-4726e331f141?q=80&w=1920&auto=format&fit=crop",
    explanation: "GPU nozīmē Grafiskais Procesors (Graphics Processing Unit), kas ir specializēta elektroniska shēma, kas paredzēta attēlu veidošanas paātrināšanai."
  },
  {
    id: 't2',
    type: QuestionType.TEXT,
    text: "Kura programmēšanas valoda ir pazīstama kā 'visu valodu māte'?",
    options: ["C", "Assembly", "ALGOL", "Fortran"],
    correctAnswerIndex: 2,
    visualPrompt: "code",
    visualHeaderUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1920&auto=format&fit=crop",
    explanation: "ALGOL (Algorithmic Language) bieži dēvē par visu valodu māti, jo tā spēcīgi ietekmēja C, C++, Java un Pascal."
  },
  {
    id: 's1',
    type: QuestionType.TEXT,
    text: "Kas ir melnā cauruma notikumu horizonts?",
    options: ["Centrālā singularitāte", "Neatgriešanās punkts", "Akrecijas disks", "Magnētiskā lauka līnija"],
    correctAnswerIndex: 1,
    visualPrompt: "black hole",
    visualHeaderUrl: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=1920&auto=format&fit=crop",
    explanation: "Notikumu horizonts ir robeža ap melno caurumu, aiz kuras gaisma vai cits starojums vairs nevar izkļūt."
  },
  {
    id: 's2',
    type: QuestionType.TEXT,
    text: "Kurai cēlgāzei atomskaitlis ir 10 un simbols 'Ne'?",
    options: ["Slāpeklis", "Neons", "Niķelis", "Nobelijs"],
    correctAnswerIndex: 1,
    visualPrompt: "neon",
    visualHeaderUrl: "https://images.unsplash.com/photo-1563245372-f21724e3856d?q=80&w=1920&auto=format&fit=crop",
    explanation: "Neons ir ķīmiskais elements ar simbolu Ne un atomskaitli 10. Tā ir cēlgāze."
  },
  {
    id: 'h1',
    type: QuestionType.TEXT,
    text: "Kuras civilizācijas senais analogais dators ir 'Antikiteras mehānisms'?",
    options: ["Romiešu", "Ēģiptiešu", "Grieķu", "Maiju"],
    correctAnswerIndex: 2,
    visualPrompt: "ancient gear",
    visualHeaderUrl: "https://images.unsplash.com/photo-1599739291060-4578e77dac5d?q=80&w=1920&auto=format&fit=crop",
    explanation: "Antikiteras mehānisms ir sens grieķu ar roku darbināms modelis, kas tiek uzskatīts par vecāko analogā datora piemēru."
  },
  {
    id: 'h2',
    type: QuestionType.TEXT,
    text: "Kiberpanka (Cyberpunk) žanrā, kas raksturo sabiedrību?",
    options: ["Augstā tehnoloģija, augsta dzīve", "Zema tehnoloģija, zema dzīve", "Augstā tehnoloģija, zema dzīve", "Saules enerģija un daba"],
    correctAnswerIndex: 2,
    visualPrompt: "cyberpunk city",
    visualHeaderUrl: "https://images.unsplash.com/photo-1605806616949-1e87b487bc2a?q=80&w=1920&auto=format&fit=crop",
    explanation: "'High tech, low life' (Augstā tehnoloģija, zema dzīve) ir kiberpanka žanra definējošā iezīme."
  },
  {
    id: 'g1',
    type: QuestionType.TEXT,
    text: "Kāds ir gaismas ātrums vakuumā?",
    options: ["299,792 km/s", "300,000 km/s", "150,000 km/s", "1,080,000 km/h"],
    correctAnswerIndex: 0,
    visualPrompt: "light speed",
    visualHeaderUrl: "https://images.unsplash.com/photo-1464802686167-b939a6910659?q=80&w=1920&auto=format&fit=crop",
    explanation: "Gaismas ātrums vakuumā ir precīzi 299,792,458 metri sekundē."
  },
  {
    id: 'g2',
    type: QuestionType.TEXT,
    text: "Kura šaha figūra var pārvietoties pa diagonāli jebkurā lauciņu skaitā?",
    options: ["Tornis", "Zirgs", "Laidnis", "Karalis"],
    correctAnswerIndex: 2,
    visualPrompt: "chess",
    visualHeaderUrl: "https://images.unsplash.com/photo-1586165368502-1bad197a6461?q=80&w=1920&auto=format&fit=crop",
    explanation: "Laidnis pārvietojas pa diagonāli jebkurā lauciņu skaitā uz priekšu vai atpakaļ."
  },
  {
    id: 'lv1',
    type: QuestionType.TEXT,
    text: "Kurā gadā Latvija ieguva neatkarību no Krievijas impērijas?",
    options: ["1917", "1918", "1920", "1922"],
    correctAnswerIndex: 1,
    visualPrompt: "Latvia independence",
    visualHeaderUrl: "https://images.unsplash.com/photo-1599423423923-7f8c6d5e6e49?q=80&w=1920&auto=format&fit=crop",
    explanation: "Latvija pasludināja neatkarību 1918. gada 18. novembrī."
  },
  {
    id: 'lv2',
    type: QuestionType.TEXT,
    text: "Kas ir Latvijas galvaspilsēta?",
    options: ["Liepāja", "Daugavpils", "Rīga", "Ventspils"],
    correctAnswerIndex: 2,
    visualPrompt: "Riga city",
    visualHeaderUrl: "https://images.unsplash.com/photo-1513622470522-26c3c8a854bc?q=80&w=1920&auto=format&fit=crop",
    explanation: "Rīga ir Latvijas galvaspilsēta un lielākā pilsēta."
  },
  {
    id: 'lv3',
    type: QuestionType.TEXT,
    text: "Kura upe ir garākā Latvijā?",
    options: ["Lielupe", "Venta", "Gauja", "Daugava"],
    correctAnswerIndex: 3,
    visualPrompt: "Daugava river",
    visualHeaderUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1920&auto=format&fit=crop",
    explanation: "Daugava ir garākā upe Latvijā ar kopējo garumu 1020 km."
  },
  {
    id: 'sc1',
    type: QuestionType.TEXT,
    text: "Kāds ir Saules diametrs salīdzinājumā ar Zemes diametru?",
    options: ["10 reizes lielāks", "50 reizes lielāks", "109 reizes lielāks", "1000 reizes lielāks"],
    correctAnswerIndex: 2,
    visualPrompt: "sun earth comparison",
    visualHeaderUrl: "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?q=80&w=1920&auto=format&fit=crop",
    explanation: "Saules diametrs ir aptuveni 109 reizes lielāks par Zemes diametru."
  }
];

const cleanJSON = (text: string): string => {
  try {
    let clean = text.replace(/```json/g, '').replace(/```/g, '');
    const firstBrace = clean.indexOf('{');
    const lastBrace = clean.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace >= 0) {
      clean = clean.substring(firstBrace, lastBrace + 1);
    }
    return clean.trim();
  } catch (e) {
    return "{}";
  }
};

export const generateImage = async (prompt: string): Promise<string> => {
    const safePrompt = prompt.replace(/[^a-zA-Z0-9 ]/g, '').slice(0, 100); 
    const enhancedPrompt = `${safePrompt} cinematic 8k detailed`;
    const encoded = encodeURIComponent(enhancedPrompt);
    const seed = Math.floor(Math.random() * 99999);
    return `https://image.pollinations.ai/prompt/${encoded}?width=1280&height=720&nologo=true&seed=${seed}&model=flux`;
};

export const generateTriviaData = async (topic: string = 'general knowledge'): Promise<Question> => {
  const useGemini = !!API_KEY;

  if (useGemini) {
      try {
        const model = "gemini-2.5-flash"; 
        const result = await ai.models.generateContent({
          model,
          contents: `Generate a challenging trivia question about ${topic} in Latvian language (Latviešu valoda). visualPrompt should be English description for image generation. Make sure the question is factually accurate and has exactly 4 options with only one correct answer.`,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                questionText: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING },
                visualPrompt: { type: Type.STRING },
                type: { type: Type.STRING, enum: ["TEXT", "IMAGE_OPTIONS"] }
                },
                required: ["questionText", "options", "correctIndex", "explanation", "visualPrompt"],
            },
          }
        });
        const data = JSON.parse(cleanJSON(result.text || '{}'));
        
        let headerUrl = await generateImage(data.visualPrompt || topic);
        
        return {
          id: crypto.randomUUID(),
          type: data.type === "IMAGE_OPTIONS" ? QuestionType.IMAGE_OPTIONS : QuestionType.TEXT,
          text: data.questionText,
          options: data.options,
          correctAnswerIndex: data.correctIndex,
          explanation: data.explanation,
          visualPrompt: data.visualPrompt,
          visualHeaderUrl: headerUrl,
        };
      } catch (e) {
        console.warn("Gemini unavailable, switching to Neural DB:", e);
      }
  }

  const randomQ = NEURAL_DATABASE[Math.floor(Math.random() * NEURAL_DATABASE.length)];
  return {
      ...randomQ,
      id: crypto.randomUUID(), 
  };
};

export const generateCompleteQuestion = async (
  roundNumber: number, 
  topic: string,
): Promise<Question> => {
  const questionData = await generateTriviaData(topic || `general knowledge, difficulty level ${roundNumber}`);
  
  let optionImages: string[] | undefined = undefined;
  if (questionData.type === QuestionType.IMAGE_OPTIONS) {
    const promises = questionData.options.map(opt => 
       generateImage(`icon of ${opt} black background`)
    );
    optionImages = await Promise.all(promises);
  }

  return {
    ...questionData,
    optionImages: optionImages,
  };
};
