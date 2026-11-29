
import { useState } from 'react'

type Article = {
    title: string
    category: string
    description: string
    content: string[]
}

const articles: Article[] = [
    {
        title: 'Understanding Your Menstrual Cycle',
        category: 'Cycle Basics',
        description: 'Learn about the different phases of the menstrual cycle.',
        content: [
            'The menstrual cycle is a recurring process in which the body prepares for a possible pregnancy. Cycle length can vary from person to person and from month to month.',
            'Menstrual phase: The uterine lining sheds, resulting in menstrual bleeding.',
            'Follicular phase: Hormonal signals help an ovarian follicle develop. This phase begins on the first day of menstruation.',
            'Ovulation: An ovary releases an egg. The timing varies, and it does not always occur on the same cycle day.',
            'Luteal phase: Hormones change after ovulation. If pregnancy does not occur, hormone levels fall and a new menstrual period begins.',
            'Tracking your cycle over several months may help you understand your own patterns. Calendar predictions are estimates, not guarantees.'
        ],
    },
    {
        title: 'Understanding Period Symptoms',
        category: 'Wellness',
        description: 'Explore common symptoms and ways to track them.',
        content: [
            'People can experience different symptoms before or during their periods. Symptoms can also change between cycles.',
            'Common symptoms include cramps, headaches, bloating, fatigue and changes in mood.',
            'Tracking when symptoms occur, how long they last and how they affect daily activities may help you recognize patterns.',
            'Gentle movement, adequate rest, hydration and a warm compress may help with some discomfort.',
            'Symptoms that are severe, persistent or interfere with school, sleep or everyday activities deserve medical attention.'
        ],
    },
    {
        title: 'PCOS Awareness',
        category: 'Hormonal Health',
        description: 'Understand PCOS, common signs and when to seek medical advice.',
        content: [
            'Polycystic ovary syndrome (PCOS) is a hormonal condition that can affect menstrual cycles and other aspects of health.',
            'Some people with PCOS experience irregular periods, acne or increased facial or body hair. Experiences differ, and not everyone has the same symptoms.',
            'PCOS cannot be confirmed by one symptom alone. A healthcare professional assesses symptoms and medical history and may recommend tests.',
            'If your periods are consistently irregular or you have concerns about hormonal changes, consider talking to a healthcare professional.',
            'PCOS is manageable with appropriate care and support. Having PCOS is not your fault.'
        ],
    },
    {
        title: 'Endometriosis Awareness',
        category: 'Health Awareness',
        description: 'Learn about endometriosis and why persistent pain deserves attention.',
        content: [
            'Endometriosis is a condition in which tissue similar to the lining of the uterus grows outside the uterus.',
            'It may be associated with painful periods, ongoing pelvic pain, pain during bowel movements or urination around periods, and fatigue.',
            'Painful periods are not something you have to automatically accept as normal, particularly if pain disrupts your daily life.',
            'Symptoms can have different causes, so a healthcare professional can help assess them and discuss appropriate care.',
            'Seeking help for persistent pain is a reasonable step toward understanding what is happening.'
        ],
    },
    {
        title: 'Healthy Cycle Habits',
        category: 'Self Care',
        description: 'Explore sleep, nutrition and general wellbeing habits.',
        content: [
            'Everyday habits can support general wellbeing, although they cannot guarantee a regular menstrual cycle.',
            'Sleep: Try to maintain a consistent sleep routine and get enough rest.',
            'Nutrition: Eat a variety of foods regularly to support your overall health.',
            'Movement: Choose physical activities that feel comfortable and enjoyable for you.',
            'Stress: Taking breaks, relaxing activities and talking with someone you trust may help you manage stress.',
            'Notice changes in your cycle without judging yourself. Your body can naturally change over time.'
        ],
    },
]

const categories = ['All Topics', ...new Set(articles.map(article => article.category))]

function HealthLibrary() {
    const [search, setSearch] = useState('')
    const [activeCategory, setActiveCategory] = useState('All Topics')
    const [selectedArticle, setSelectedArticle] = useState<Article | null>(null)

    const filteredArticles = articles.filter(article => {
        const matchesCategory =
            activeCategory === 'All Topics' || article.category === activeCategory

        const searchText = `${article.title} ${article.category} ${article.description} ${article.content.join(' ')}`.toLowerCase()
        const normalizedSearch = search.trim().toLowerCase()
        const matchesSearch = searchText.includes(normalizedSearch)

        return matchesCategory && matchesSearch
    })

    return (
        <section className="calendar-section">
            <h2>Health Library</h2>
            <p>Explore reliable, easy-to-understand menstrual health and wellness information.</p>

            <input
                type="text"
                placeholder="Search health topics..."
                value={search}
                onChange={e => {
                    setSearch(e.target.value)
                    setSelectedArticle(null)
                }}
                style={{
                    width: '100%',
                    maxWidth: '450px',
                    padding: '12px 15px',
                    margin: '20px 0',
                    border: '1px solid #e5d8eb',
                    borderRadius: '10px',
                    outline: 'none',
                }}
            />

            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                marginBottom: '24px',
            }}>
                {categories.map(category => (
                    <button
                        key={category}
                        type="button"
                        onClick={() => {
                            setActiveCategory(category)
                            setSelectedArticle(null)
                        }}
                        style={{
                            padding: '9px 15px',
                            borderRadius: '20px',
                            border: '1px solid #e2d4eb',
                            background: activeCategory === category ? '#9870b5' : '#fff',
                            color: activeCategory === category ? '#fff' : '#76568a',
                            cursor: 'pointer',
                        }}
                    >
                        {category}
                    </button>
                ))}
            </div>

            {selectedArticle ? (
                <div className="card">
                    <button
                        type="button"
                        onClick={() => setSelectedArticle(null)}
                        style={{
                            border: 'none',
                            background: 'none',
                            color: '#9870b5',
                            cursor: 'pointer',
                            marginBottom: '15px',
                        }}
                    >
                        ← Back to articles
                    </button>

                    <span style={{ color: '#9870b5' }}>
                        {selectedArticle.category}
                    </span>

                    <h2>{selectedArticle.title}</h2>

                    {selectedArticle.content.map((paragraph, index) => (
                        <p key={index} style={{ lineHeight: 1.8, marginBottom: '16px' }}>
                            {paragraph}
                        </p>
                    ))}

                    <p style={{ fontSize: '13px', color: '#888', marginTop: '24px' }}>
                        Educational information only. For personal health concerns, consult a qualified healthcare professional.
                    </p>
                </div>
            ) : (
                <div className="dashboard-cards">
                    {filteredArticles.length === 0 ? (
                        <div className="card">
                            <h3>No topics found</h3>
                            <p>Try another search term or category.</p>
                        </div>
                    ) : (
                        filteredArticles.map(article => (
                            <div className="card" key={article.title}>
                                <span style={{ color: '#9870b5', fontSize: '13px' }}>
                                    {article.category}
                                </span>
                                <h3>{article.title}</h3>
                                <p>{article.description}</p>

                                <button
                                    type="button"
                                    className="action-button read-article-button"
                                    onClick={() => setSelectedArticle(article)}
                                >
                                    Read Article →
                                </button>
                            </div>
                        ))
                    )}
                </div>
            )}
        </section>
    )
}

export default HealthLibrary
