import { createContext, useState, useEffect } from "react";
import axios from "axios";

export const Context = createContext();

const ContextProvider = (props) => {
    const [input, setInput] = useState("");
    const [recentPrompt, setRecentPrompt] = useState("");
    const [prevPrompts, setPrevPrompts] = useState([]);
    const [showResult, setShowResult] = useState(false);
    const [loading, setLoading] = useState(false);
    const [resultData, setResultData] = useState("");
    const [messages, setMessages] = useState([]);
    const [theme, setTheme] = useState("dark");

    useEffect(() => {
        document.body.className = theme;
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === "light" ? "dark" : "light");
    }

    const clearHistory = () => {
        setPrevPrompts([]);
        setMessages([]);
        setRecentPrompt("");
        setShowResult(false);
    }

    const delayPara = (index, nextWord) => {
        setTimeout(function () {
            setResultData(prev => prev + nextWord);
        }, 75 * index);
    }

    const newChat = () => {
        setLoading(false);
        setShowResult(false);
        setMessages([]);
    }

    const onSent = async (prompt) => {
        if (loading) return; // Prevent duplicate requests
        
        setResultData("");
        setLoading(true);
        setShowResult(true);
        
        const currentInput = prompt || input;
        
        // Add user message to history and an empty model message placeholder
        const userMessage = { role: "user", text: currentInput };
        setMessages(prev => [...prev, userMessage, { role: "model", text: "" }]);
        setRecentPrompt(currentInput);
        if (!prompt) {
            setPrevPrompts(prev => [...prev, currentInput]);
        }
        setInput("");

        try {
            const response = await axios.post("http://localhost:5000/api/chat", {
                message: currentInput
            });

            const botResponse = response.data.response;
            setLoading(false); // Stop shimmer before typing
            
            // Simulation of typing effect by updating the last message
            let responseArray = botResponse.split(" ");
            for (let i = 0; i < responseArray.length; i++) {
                const nextWord = responseArray[i] + " ";
                setTimeout(() => {
                    setMessages(prev => {
                        const newMessages = [...prev];
                        const lastIndex = newMessages.length - 1;
                        newMessages[lastIndex] = { 
                            ...newMessages[lastIndex], 
                            text: newMessages[lastIndex].text + nextWord 
                        };
                        return newMessages;
                    });
                }, 40 * i);
            }
            
        } catch (error) {
            console.error("Error sending message:", error);
            const errorMessage = { role: "model", text: "Error: Could not reach the server. Please check your connection." };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    }

    const contextValue = {
        prevPrompts,
        setPrevPrompts,
        onSent,
        setRecentPrompt,
        recentPrompt,
        showResult,
        loading,
        resultData,
        input,
        setInput,
        newChat,
        messages,
        clearHistory,
        theme,
        toggleTheme
    }

    return (
        <Context.Provider value={contextValue}>
            {props.children}
        </Context.Provider>
    )
}

export default ContextProvider;
