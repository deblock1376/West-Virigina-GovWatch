// FIX: Import GenerateContentResponse for proper typing.
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";

export interface Source {
  title: string;
  uri: string;
}

export interface Meeting {
  title: string;
  date: string;
  status: 'Upcoming' | 'Happened' | 'Cancelled' | 'Unknown';
  agenda_summary: string;
  key_decisions: string;
  source_url: string;
}

export interface TipSheet {
  meetings: Meeting[];
  sources: Source[];
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateTipSheet(municipality: string, targetUrl?: string): Promise<TipSheet> {
  let prompt = `
    Act as an expert AI data scraper for a news organization in West Virginia.
    Your task is to find and structure information about recent or upcoming local government meetings for ${municipality}, West Virginia.

    Your response must be a single, raw JSON object. Do not include any markdown formatting like \`\`\`json.
    The JSON object should have a single root key: "meetings".
    The value of "meetings" must be an array of meeting objects.

    Each meeting object in the array must have the following keys:
    - "title": (string) The official name of the meeting.
    - "date": (string) The meeting date in 'YYYY-MM-DD' format.
    - "status": (string) One of 'Upcoming', 'Happened', 'Cancelled', 'Unknown'.
    - "agenda_summary": (string) A concise summary of the agenda.
    - "key_decisions": (string) A brief summary of key decisions or outcomes.
    - "source_url": (string) A direct URL to the meeting's agenda or minutes.
  `;

  if (targetUrl) {
    prompt += `
      A specific URL has been provided: ${targetUrl}. Analyze the content at this URL as your primary source.
    `;
  }

  prompt += `
    Use Google Search to find the latest information. Strongly prioritize the official government website for ${municipality} (e.g., a .gov domain) and its pages for public meetings, agendas, and minutes. Also consider information from reputable local news outlets that directly cite official government proceedings.

    Identify 2-4 distinct and significant meetings from the last month or the near future. For each meeting, provide the requested structured data.
  `;

  // FIX: Declare response outside the try block so it is accessible in the catch block.
  let response: GenerateContentResponse | undefined;

  try {
    response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    const sources: Source[] = [];

    if (groundingMetadata?.groundingChunks) {
      for (const chunk of groundingMetadata.groundingChunks) {
        if (chunk.web && chunk.web.uri && chunk.web.title) {
          if (!sources.some(source => source.uri === chunk.web.uri)) {
            sources.push({
              uri: chunk.web.uri,
              title: chunk.web.title,
            });
          }
        }
      }
    }

    let jsonString = response.text.trim();
    if (jsonString.startsWith("```json")) {
      jsonString = jsonString.substring(7, jsonString.length - 3).trim();
    } else if (jsonString.startsWith("```")) {
      jsonString = jsonString.substring(3, jsonString.length - 3).trim();
    }
    
    const parsedResponse = JSON.parse(jsonString);

    return {
      meetings: parsedResponse.meetings || [],
      sources: sources,
    };
  } catch (error) {
    // FIX: The `response` object is now in scope. Use optional chaining `?.` because `response` may be undefined if the API call itself failed.
    console.error("Error processing Gemini API response:", error, "Raw response:", response?.text);
    if (error instanceof SyntaxError) {
      throw new Error("The API returned an invalid data format. Please try again.");
    }
    throw new Error("The Gemini API call failed. See the console for details.");
  }
}