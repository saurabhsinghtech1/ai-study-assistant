





const input = document.querySelector("input");
const button = document.querySelector("button");
const answer = document.querySelector("#answer");
const chatHistory = document.querySelector("#chat-history");
const clearButton = document.querySelector("#clear-chat");
const subjectSelect = document.querySelector("#subject");

// Load saved chat history
let savedChats = JSON.parse(localStorage.getItem("chatHistory")) || [];

// Display saved chats
function displayChats() {
    chatHistory.innerHTML = "";

    savedChats.forEach(chat => {
        createChatItem(chat.question, chat.answer);
    });
}

// Create chat item
function createChatItem(question, aiResponse) {

    const chatItem = document.createElement("div");
    chatItem.className = "chat-item";

    const userQuestion = document.createElement("div");
    userQuestion.className = "user-message";
    userQuestion.innerText = "You: " + question;

    const aiAnswer = document.createElement("div");
    aiAnswer.className = "ai-message";
    aiAnswer.innerText = "AI: " + aiResponse;

    const copyButton = document.createElement("button");
    copyButton.innerText = "Copy Answer";
    copyButton.className = "copy-button";

    copyButton.addEventListener("click", async function() {
        try {
            await navigator.clipboard.writeText(aiResponse);
            copyButton.innerText = "Copied!";
        } catch (error) {
            copyButton.innerText = "Copy failed";
        }
    });

    chatItem.appendChild(userQuestion);
    chatItem.appendChild(aiAnswer);
    chatItem.appendChild(copyButton);

    chatHistory.prepend(chatItem);
}

// Show old chats when page loads
displayChats();

// Ask AI
button.addEventListener("click", async function () {

    const question = input.value.trim();

    if (question === "") {
        answer.innerText = "Please enter your question!";
        return;
    }

    button.disabled = true;
    button.innerText = "Thinking...";
    answer.innerText = "AI is thinking... Please wait";

    try {
        const response = await fetch("/ask", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: question,
                subject: subjectSelect.value
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong");
        }

        // Save new chat
        savedChats.unshift({
            question: question,
            answer: data.answer
        });

        localStorage.setItem("chatHistory", JSON.stringify(savedChats));

        createChatItem(question, data.answer);

        input.value = "";
        answer.innerText = "";

    } catch (error) {
        answer.innerText = "Something went wrong. Please try again.";

    } finally {
        button.disabled = false;
        button.innerText = "Ask AI";
    }
});

// Clear Chat
clearButton.addEventListener("click", function () {

    const confirmClear = confirm("Are you sure you want to clear chat history?");

    if (confirmClear) {
        savedChats = [];

        localStorage.removeItem("chatHistory");

        chatHistory.innerHTML = "";
        answer.innerText = "";
    }
});

// Send question using Enter
input.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        button.click();
    }
});
