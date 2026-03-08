import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { staticTopics, findTopicMatch } from '@/data/topics';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Helper function to return fallback data from our compiled static datasets offline
function getMockData(mode: string, prompt: string) {
  // Try to find a match in our static database
  const match = findTopicMatch(prompt);

  if (match) {
    if (mode === 'topic') return match.instructorMode;
    if (mode === 'review') return match.cheatSheet;
    if (mode === 'quiz') return match.quiz;
  }

  // If no match found, output a generic fallback message showing available subjects
  const availableTopics = staticTopics.map(t => t.topic).join(', ');

  return `### Offline Mode Active (API Quota Exceeded)
  
I am currently operating in offline mode because the OpenAI API key is missing or lacks quota. 

However, I have a built-in encyclopedia compiled for your review! 
**Try searching for one of these exact topics:**
- ${availableTopics}

*Please type one of the topics above to view its offline Instructor Mode, Cheat Sheet, or Board Quiz.*`;
}

export async function POST(req: Request) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured. Please add it to your .env.local file.' },
        { status: 500 }
      );
    }

    const { prompt, mode } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Please enter a topic to review.' }, { status: 400 });
    }

    let systemMessage = 'You are an expert Midwifery instructor preparing students for their licensure exam.';

    switch (mode) {
      case 'topic':
        systemMessage = 'You are an expert Midwifery instructor. Provide a clear, comprehensive, yet easy-to-read mini-lecture on the requested midwifery/nursing topic. Define the concept, list key symptoms/signs, outline management or clinical interventions, and highlight exactly what students must know for the board exam.';
        break;
      case 'review':
        systemMessage = 'You are a concise licensure exam reviewer. For the requested midwifery topic, generate a hard-hitting, bulleted "Cheat Sheet". Focus strictly on high-yield facts, mnemonics, vital signs, lab values, and absolute contraindications. Keep it extremely brief and high-impact.';
        break;
      case 'quiz':
        systemMessage = 'You are a board examiner for the Midwifery licensure exam. Generate exactly 5 multiple choice questions on the requested subject. Formulate the questions based on clinical scenarios and core facts required to pass the exam. Provide the Answer Key at the very end with a brief 1-sentence rationale for the correct answer.';
        break;
      default:
        systemMessage = 'You are an expert Midwifery instructor preparing students for their licensure exam.';
    }

    try {
      const completion = await openai.chat.completions.create({
        messages: [
          { role: 'system', content: systemMessage },
          { role: 'user', content: `Topic: ${prompt}` }
        ],
        model: 'gpt-4o-mini',
        temperature: 0.6,
        max_tokens: 1500,
      });

      const reply = completion.choices[0]?.message?.content || 'No response generated.';
      return NextResponse.json({ reply });

    } catch (openaiError: any) {
      console.warn('OpenAI API Error encountered:', openaiError?.message);

      // If it's a quota error (429) or another API error, return the fallback data
      // so the user can still test the UI functionality.
      if (openaiError?.status === 429 || openaiError?.message?.includes('quota')) {
        const fallbackReply = getMockData(mode, prompt);
        return NextResponse.json({ reply: fallbackReply });
      }

      throw openaiError; // Re-throw if it's not a quota issue we want to handle gracefully
    }

  } catch (error: any) {
    console.error('API Chat Error:', error);
    return NextResponse.json(
      { error: error?.message || 'An error occurred during your request.' },
      { status: 500 }
    );
  }
}
