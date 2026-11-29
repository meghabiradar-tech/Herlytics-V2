import { useEffect, useRef, useState } from 'react'

type Message = {
    role: 'user' | 'ai'
    text: string
}

const initialMessage: Message = {
    role: 'ai',
    text: "Hi! I'm Her AI, your menstrual health education companion. You can ask me about periods, cycle phases, symptoms, hormones, or general wellness. What would you like to learn about today?",
}

const suggestedQuestions = [
    'What are the phases of my cycle?',
    'Why do period cramps happen?',
    'What is PMS?',
    'How can I track my symptoms?',
]

function getEducationalResponse(question: string): string {
    const text = question.toLowerCase()

    if (
        text.includes('phase') ||
        text.includes('follicular') ||
        text.includes('ovulation') ||
        text.includes('luteal')
    ) {
        return 'The menstrual cycle is commonly described in four phases: menstruation, the follicular phase, ovulation, and the luteal phase. Hormones change throughout the cycle, and the timing of these phases varies between individuals. App-based estimates are not exact.'
    }

    if (
        text.includes('cramp') ||
        text.includes('pain') ||
        text.includes('ache')
    ) {
        return 'Period cramps happen when the uterus contracts to help shed its lining. These contractions are influenced by substances called prostaglandins. Gentle warmth and rest may help some people. If pain is severe, persistent, or interfering with daily activities, talk with a trusted adult and healthcare professional.'
    }

    if (
        text.includes('pms') ||
        text.includes('premenstrual')
    ) {
        return 'PMS (premenstrual syndrome) refers to symptoms some people experience before their period, such as mood changes, headaches, tiredness, or bloating. Symptoms vary, and not everyone experiences PMS. Tracking symptoms may help you understand your own patterns.'
    }

    if (
        text.includes('symptom') ||
        text.includes('track') ||
        text.includes('logging')
    ) {
        return 'You can track symptoms such as cramps, headaches, mood changes, fatigue, or bloating in Herlytics. Recording when they occur and how they affect you may help you notice patterns over time. Your records are observations, not a diagnosis.'
    }

    if (
        text.includes('hormone') ||
        text.includes('estrogen') ||
        text.includes('progesterone')
    ) {
        return 'Estrogen and progesterone are important hormones involved in regulating the menstrual cycle. Their levels change naturally throughout the cycle and influence processes in the body. Hormonal patterns and cycle experiences can vary from person to person.'
    }

    if (
        text.includes('bloat') ||
        text.includes('swelling')
    ) {
        return 'Bloating can happen around different times of the menstrual cycle. Hormonal changes may influence fluid balance and digestion. It can vary from month to month. If it is persistent, severe, or concerning, consider discussing it with a healthcare professional.'
    }

    if (
        text.includes('irregular') ||
        text.includes('late period') ||
        text.includes('missed period') ||
        text.includes('cycle length')
    ) {
        return 'Menstrual cycles can vary, especially during adolescence. Stress, illness, changes in routine, and normal hormonal development can affect timing. Tracking your dates may help you notice patterns, but an app cannot determine the cause of cycle changes. If you are concerned, talk with a healthcare professional.'
    }

    if (
        text.includes('period') ||
        text.includes('menstruation') ||
        text.includes('menstrual')
    ) {
        return 'Menstruation is the process in which the uterus sheds its lining, resulting in bleeding. Periods are a natural part of the menstrual cycle. The length, flow, and symptoms can vary from person to person and from cycle to cycle.'
    }

    if (
        text.includes('mood') ||
        text.includes('emotional') ||
        text.includes('irritable')
    ) {
        return 'Some people notice mood or emotional changes around their period. Hormonal changes, sleep, stress, and other factors may contribute. Experiences are different for everyone, and tracking how you feel can help you notice patterns.'
    }

    return 'I can help with general menstrual health education, cycle phases, common symptoms, hormones, and wellness. This version of Her AI uses predefined educational responses, not a live AI service yet. If you have a personal health concern, a trusted adult or healthcare professional can help you get reliable guidance.'
}

function HerAI() {
    const [question, setQuestion] = useState('')
    const [isTyping, setIsTyping] = useState(false)
    const [messages, setMessages] = useState<Message[]>([initialMessage])

    const chatEndRef = useRef<HTMLDivElement | null>(null)
    const pendingResponseRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    // Auto-scroll when messages or typing state change
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, isTyping])

    // Clean up pending response on component unmount
    useEffect(() => {
        return () => {
            if (pendingResponseRef.current) {
                clearTimeout(pendingResponseRef.current)
            }
        }
    }, [])

    function sendMessage(customQuestion?: string) {
        const text = (customQuestion ?? question).trim()

        if (!text || isTyping) return

        const reply = getEducationalResponse(text)

        setMessages(previous => [
            ...previous,
            { role: 'user', text },
        ])

        setQuestion('')
        setIsTyping(true)

        pendingResponseRef.current = setTimeout(() => {
            setMessages(previous => [
                ...previous,
                { role: 'ai', text: reply },
            ])

            setIsTyping(false)
            pendingResponseRef.current = null
        }, 500)
    }

    function clearChat() {
        if (pendingResponseRef.current) {
            clearTimeout(pendingResponseRef.current)
            pendingResponseRef.current = null
        }

        setQuestion('')
        setIsTyping(false)
        setMessages([initialMessage])
    }

    return (
        <section className="calendar-section her-ai-section">
            <h2>Her AI</h2>
            <p>Your menstrual health education companion.</p>

            <button
                type="button"
                className="action-button clear-chat-button"
                onClick={clearChat}
            >
                Clear conversation
            </button>

            <div className="ai-chat">
                {messages.map((message, index) => (
                    <div
                        className={`chat-message ${message.role}`}
                        key={index}
                    >
                        {message.text}
                    </div>
                ))}

                {isTyping && (
                    <div className="chat-message ai typing-indicator">
                        Her AI is thinking...
                    </div>
                )}

                <div ref={chatEndRef} />
            </div>

            {messages.length === 1 && (
                <div className="ai-suggestions">
                    <p>Suggested questions</p>

                    <div className="suggestion-list">
                        {suggestedQuestions.map(suggestion => (
                            <button
                                key={suggestion}
                                type="button"
                                className="suggestion-button"
                                disabled={isTyping}
                                onClick={() => sendMessage(suggestion)}
                            >
                                {suggestion}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div className="ai-input">
                <input
                    value={question}
                    onChange={event => setQuestion(event.target.value)}
                    onKeyDown={event => {
                        if (event.key === 'Enter') {
                            sendMessage()
                        }
                    }}
                    placeholder="Ask Her AI a question..."
                    disabled={isTyping}
                    maxLength={500}
                />

                <button
                    type="button"
                    onClick={() => sendMessage()}
                    disabled={!question.trim() || isTyping}
                >
                    {isTyping ? 'Thinking...' : 'Send'}
                </button>
            </div>

            <p className="ai-disclaimer">
                Her AI preview uses predefined educational responses, not a live AI
                model. It is not designed for diagnosis or treatment. For health
                concerns, speak with a qualified healthcare professional.
            </p>
        </section>
    )
}

export default HerAI