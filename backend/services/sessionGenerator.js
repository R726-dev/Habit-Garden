
const OpenAI = require('openai')

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1'
})

const generateSessions = async ({
  name,
  description,
  category,
  dailyTarget
}) => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('Groq API key is missing')
  }

  if (
    !Number.isInteger(dailyTarget) ||
    dailyTarget < 1 ||
    dailyTarget > 20
  ) {
    throw new Error('Daily target must be between 1 and 20')
  }

  const response = await client.chat.completions.create({
    model: 'openai/gpt-oss-20b',

    messages: [
      {
        role: 'system',
        content: `
          You are an expert habit coach and learning planner.

          Create a practical session plan based on the user's habit.

          Rules:
          - Write everything in English.
          - Generate exactly the requested number of sessions.
          - Arrange sessions in a logical order.
          - Make every session relevant to the habit name,
            description and category.
          - Give each session a unique and meaningful title.
          - Keep descriptions clear and beginner-friendly.
          - Give practical, step-by-step instructions.
          - Make each session achievable.
        `
      },
      {
        role: 'user',
        content: JSON.stringify({
          habitName: name,
          habitDescription: description || '',
          category,
          numberOfSessions: dailyTarget
        })
      }
    ],

    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'habit_session_plan',
        strict: true,
        schema: {
          type: 'object',
          properties: {
            sessions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  sessionNumber: {
                    type: 'integer'
                  },
                  title: {
                    type: 'string'
                  },
                  description: {
                    type: 'string'
                  },
                  instructions: {
                    type: 'string'
                  }
                },
                required: [
                  'sessionNumber',
                  'title',
                  'description',
                  'instructions'
                ],
                additionalProperties: false
              }
            }
          },
          required: ['sessions'],
          additionalProperties: false
        }
      }
    }
  })

  const content = response.choices[0].message.content

  if (!content) {
    throw new Error('AI did not generate a session plan')
  }

  const result = JSON.parse(content)

  if (
    !Array.isArray(result.sessions) ||
    result.sessions.length !== dailyTarget
  ) {
    throw new Error('AI generated an incorrect number of sessions')
  }

  return result.sessions
}

module.exports = generateSessions
