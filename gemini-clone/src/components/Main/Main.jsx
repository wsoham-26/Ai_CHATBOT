import React, { useContext, useEffect, useRef } from 'react'
import './Main.css'
import { assets } from '../../assets/assets'
import { Context } from '../../context/Context'
import TypingIndicator from './TypingIndicator'

const Main = () => {
    const { onSent, recentPrompt, showResult, loading, resultData, setInput, input, messages, theme, toggleTheme } = useContext(Context)
    const messagesEndRef = useRef(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages, loading])

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            onSent()
        }
    }

    return (
        <div className='main'>
            <div className="nav">
                <p>Jarvis</p>
                <div style={{display: 'flex', alignItems: 'center', gap: '20px'}}>
                    <img onClick={toggleTheme} style={{cursor: 'pointer', width: '24px'}} src={assets.bulb_icon} alt="Toggle Theme" title="Toggle Dark/Light Mode" />
                    <img src={assets.user_icon} alt="User" />
                </div>
            </div>
            <div className="main-container">

                {!showResult ? (
                    <>
                        <div className="greet">
                            <p><span>Hello, I'm Jarvis!</span></p>
                            <p>How can I help you today?</p>
                        </div>

                        <div className="cards">
                            <div className="card" onClick={() => onSent("Suggest places to visit on road trips")}>
                                <p>Suggest places to visit on road trips</p>
                                <img src={assets.compass_icon} alt="" />
                            </div>

                            <div className="card" onClick={() => onSent("Briefly summarize this article")}>
                                <p>Briefly summarize this article of latest progress</p>
                                <img src={assets.bulb_icon} alt="" />
                            </div>

                            <div className="card" onClick={() => onSent("Brainstorm team bonding activities")}>
                                <p>Brainstorm team bonding activities for our work retreat</p>
                                <img src={assets.message_icon} alt="" />
                            </div>

                            <div className="card" onClick={() => onSent("Improve the readability of the following code")}>
                                <p>Improve the readability of the following code</p>
                                <img src={assets.code_icon} alt="" />
                            </div>
                        </div>
                    </>
                ) : (
                    <div className='result'>
                        {messages.map((msg, index) => (
                            <div key={index} className={`result-item ${msg.role === 'user' ? 'user-message' : 'model-message'}`}>
                                <div className="result-title">
                                    <img src={msg.role === 'user' ? assets.user_icon : assets.gemini_icon} alt="" />
                                    <p>{msg.role === 'user' ? 'You' : 'Jarvis'}</p>
                                </div>
                                <div className="result-data">
                                    {msg.role === 'model' && index === messages.length - 1 && loading ? (
                                        <TypingIndicator />
                                    ) : (
                                        <p dangerouslySetInnerHTML={{ __html: msg.text }}></p>
                                    )}
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>
                )}

                <div className="main-bottom">
                    <div className="search-box">
                        <textarea
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyPress}
                            value={input}
                            placeholder="Message Jarvis..."
                            rows="1"
                            disabled={loading}
                        />
                        <div>
                            <img src={assets.gallery_icon} alt="" />
                            <img src={assets.mic_icon} alt="" />
                            {input && !loading ? (
                                <img onClick={() => onSent()} src={assets.send_icon} alt="" />
                            ) : (
                                <img className="disabled" src={assets.send_icon} alt="" />
                            )}
                        </div>
                    </div>
                    <p className="bottom-info">
                        Jarvis can make mistakes, please verify its responses.
                    </p>
                </div>
            </div>
        </div>
    )
}

export default Main

