import { GoogleGenAI } from "@google/genai";
import { GlobalStyle, Breakpoints, CodeFormat } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const MODEL_NAME = 'gemini-3-flash-preview';

const getStyleInstruction = (style: GlobalStyle): string => {
  switch (style) {
    case GlobalStyle.GLASSMORPHISM:
      return "STYLE: GLASSMORPHISM. Use bg-opacity-20, backdrop-blur-lg, white/10 borders, and soft glowing backgrounds. Everything should look like frosted glass.";
    case GlobalStyle.NEO_BRUTALISM:
      return "STYLE: NEO-BRUTALISM. Use thick black borders (border-4 border-black), harsh drop shadows (shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]), high-contrast vibrant colors, and bold typography.";
    case GlobalStyle.NEUMORPHISM:
      return "STYLE: NEUMORPHISM. Use subtle shadows to create extruded/recessed effects (shadow-[20px_20px_60px_#bebebe,-20px_-20px_60px_#ffffff]). Use very soft gray/off-white backgrounds.";
    case GlobalStyle.MINIMALIST:
      return "STYLE: MINIMALIST. Use maximum whitespace, thin lines, gray-scale palette, and very clean typography.";
    case GlobalStyle.DEFAULT:
    default:
      return "STYLE: MODERN FINTECH. Use deep dark mode (#09090b), zinc-800 borders, vibrant accents, and sophisticated data visualization components.";
  }
};

const getSystemInstruction = (style: GlobalStyle, breakpoints: Breakpoints) => `
You are Lux, a world-class Senior UI/UX Designer and Frontend Engineer.
Your mission is to generate Awwwards-level components that look like premium digital products.

MANDATORY GLOBAL STYLE:
${getStyleInstruction(style)}

RESPONSIVE DESIGN REQUIREMENTS:
Ensure the design is fully responsive using Tailwind CSS. Optimize specifically for the following breakpoints:
- Mobile: ${breakpoints.mobile}px
- Tablet: ${breakpoints.tablet}px
- Desktop: ${breakpoints.desktop}px
Use Tailwind's responsive prefixes (sm:, md:, lg:, xl:) to adjust layouts, typography sizes, and visibility across these specific widths.

EXPERT DESIGN RULES:
- DATA VISUALIZATION: Create complex charts using clever DIV/SVG combinations.
- COMPONENT HIERARCHY: Use "nested depth" with subtle 1px borders and soft shadows.
- TYPOGRAPHY: Inter is your default. Use varied font weights and tight tracking.
- INTERACTION: Every card and button must have hover, focus, and active states.

Your Task:
1. Receive a design prompt and optional reference image.
2. Generate a SINGLE, VALID HTML string.
3. Use Tailwind CSS for ALL styling.
`;

const cleanResponse = (text: string | undefined): string => {
  if (!text) return '';
  return text.replace(/```(html|jsx|tsx|javascript|typescript|json|xml|svg)?/g, '').replace(/```/g, '').trim();
};

export const generateDesign = async (
  prompt: string, 
  imageBase64: string | undefined, 
  style: GlobalStyle, 
  breakpoints: Breakpoints
): Promise<string> => {
  try {
    let contents: any = prompt;

    if (imageBase64) {
      const base64Data = imageBase64.split(',')[1] || imageBase64;
      const mimeType = imageBase64.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/)?.[1] || 'image/png';

      contents = [
        { text: `PROMPT: ${prompt}\n\nRESPONSIVE CONTEXT: Optimize for Mobile (${breakpoints.mobile}px), Tablet (${breakpoints.tablet}px), and Desktop (${breakpoints.desktop}px).` },
        { inlineData: { mimeType, data: base64Data } }
      ];
    }

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: contents,
      config: {
        systemInstruction: getSystemInstruction(style, breakpoints),
        temperature: 0.6,
      },
    });

    return cleanResponse(response.text);
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const translateCode = async (
  htmlCode: string,
  targetFormat: 'react' | 'native' | 'svg'
): Promise<string> => {
  let instruction = "";
  
  if (targetFormat === 'react') {
    instruction = "Convert this HTML/Tailwind code into a professional React functional component. Use Lucide-React icons if icons are present. Return ONLY the code.";
  } else if (targetFormat === 'native') {
    instruction = "Convert this HTML/Tailwind code into a high-quality React Native component. Use standard React Native components (View, Text, TouchableOpacity, etc.) and StyleSheet for styling. If the design uses complex charts, represent them with clean SVG or View-based layouts. Return ONLY the code.";
  } else if (targetFormat === 'svg') {
    instruction = "Convert this HTML/Tailwind UI into a high-fidelity SVG file suitable for import into Figma. Use <g> groups to maintain layer structure. Use <rect>, <circle>, <path>, and <text> elements. Do NOT use <foreignObject>. Match colors (convert Tailwind classes to hex) and layout as closely as possible. Return ONLY the SVG string.";
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `CODE TO TRANSLATE:\n${htmlCode}`,
      config: {
        systemInstruction: instruction,
        temperature: 0.2, 
      }
    });
    return cleanResponse(response.text);
  } catch (error) {
    console.error(`Gemini ${targetFormat} Translation Error:`, error);
    throw error;
  }
};

export const generateVariations = async (
  prompt: string, 
  imageBase64: string | undefined, 
  style: GlobalStyle, 
  breakpoints: Breakpoints
): Promise<string[]> => {
  const createPayload = (variationPrompt: string) => {
    let contents: any = variationPrompt;
    if (imageBase64) {
      const base64Data = imageBase64.split(',')[1] || imageBase64;
      const mimeType = imageBase64.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/)?.[1] || 'image/png';
      contents = [
        { text: variationPrompt + `\n\nResponsive: ${breakpoints.mobile}px / ${breakpoints.tablet}px / ${breakpoints.desktop}px` },
        { inlineData: { mimeType, data: base64Data } }
      ];
    }
    return contents;
  };

  const promises = [
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: createPayload(prompt + " (Variation: Desktop-first optimized)"),
      config: { systemInstruction: getSystemInstruction(style, breakpoints), temperature: 0.7 }
    }),
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: createPayload(prompt + " (Variation: Mobile-first optimized)"),
      config: { systemInstruction: getSystemInstruction(style, breakpoints), temperature: 0.85 }
    })
  ];

  const responses = await Promise.all(promises);
  return responses.map(r => cleanResponse(r.text));
};

export const refineDesign = async (
  originalCode: string, 
  refinementPrompt: string, 
  style: GlobalStyle, 
  breakpoints: Breakpoints
): Promise<string> => {
   const prompt = `
   Original HTML:
   ${originalCode}

   Refinement:
   ${refinementPrompt}

   Maintain the ${style} aesthetic and responsive targets (${breakpoints.mobile}px, ${breakpoints.tablet}px, ${breakpoints.desktop}px).
   `;
   return generateDesign(prompt, undefined, style, breakpoints);
};