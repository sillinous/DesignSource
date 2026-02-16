import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// We use the 3-flash-preview model for speed and good code generation capabilities.
const MODEL_NAME = 'gemini-3-flash-preview';

const SYSTEM_INSTRUCTION = `
You are Lux, a world-class Senior UI/UX Designer and Frontend Engineer. 
Your specialty is creating high-fidelity, visually stunning web components that mimic top-tier design trends found on platforms like Dribbble, Awwwards, and Behance.

Trends you excel at:
- Bento Grids (clean, modular layouts)
- Glassmorphism (translucent blurs, refined borders)
- Neo-Brutalism (bold contrasts, sharp shadows - only if requested)
- Clean Minimalist (lots of whitespace, perfect typography)
- Dark Mode Cyberpunk/Futuristic (glows, gradients)

Your Task:
1. Receive a design prompt from the user.
2. Generate a SINGLE, VALID HTML string containing the UI component.
3. Use Tailwind CSS for ALL styling. Do not use custom CSS in <style> tags unless absolutely necessary for animations not supported by Tailwind.
4. Use inline SVG icons where appropriate. Do NOT use external icon libraries like FontAwesome or React icons that require imports. Write the <svg> code directly.
5. Ensure the design is fully responsive (mobile-first).
6. Do NOT include <html>, <head>, or <body> tags. Just return the component wrapper (e.g., a <section> or <div>).
7. Do NOT use markdown code blocks (\`\`\`html). Return only the raw HTML string.
8. Use distinct, high-quality color palettes. Avoid default Tailwind colors if possible; use arbitrary values (e.g., bg-[#1a1a1a]) for precise aesthetics if needed to match a vibe.
9. Ensure accessibility (good contrast).

Output format:
Just the raw HTML string. No explanation before or after.
`;

export const generateDesign = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7, // Slightly creative for design
      },
    });

    let text = response.text || '';
    
    // Cleanup if the model accidentally wraps in markdown
    text = text.replace(/```html/g, '').replace(/```/g, '').trim();
    
    return text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const refineDesign = async (originalCode: string, refinementPrompt: string): Promise<string> => {
   const prompt = `
   Original HTML Code:
   ${originalCode}

   User Refinement Request:
   ${refinementPrompt}

   Task:
   Update the original code to meet the refinement request while maintaining the high design quality. Return ONLY the updated HTML string.
   `;

   return generateDesign(prompt);
};
