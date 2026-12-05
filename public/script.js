




const input = document.querySelector("input");
const button = document.querySelector("button");
const answer = document.querySelector("#answer");
const chatHistory = document.querySelector("#chat-history");
const clearButton = document.querySelector("#clear-chat");
const subjectSelect = document.querySelector("#subject");

button.addEventListener("click", async function () {

    const question = input.value.trim();

    if (question === "") {
        answer.innerText = "Please enter your question!";
        return;
    }

    button.disabled = true;
    button.innerText = "Thinking...";
    answer.innerText = "⏳ AI is thinking... Please wait";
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

        

        const chatItem = document.createElement("div");
        chatItem.className = "chat-item";

        const userQuestion = document.createElement("div");
        userQuestion.className = "user-message";
        userQuestion.innerText = "You: " + question;

        const aiAnswer = document.createElement("div");
        aiAnswer.className = "ai-message";
        aiAnswer.innerText = "AI: " + data.answer;
        const copyButton = document.createElement("button");
copyButton.innerText = "Copy Answer";
copyButton.className = "copy-button";

copyButton.addEventListener("click", async function() {
    try {
        await navigator.clipboard.writeText(data.answer);
        copyButton.innerText = "Copied!";
    } catch (error) {
        copyButton.innerText = "Copy failed";
    }
});

        chatItem.appendChild(userQuestion);
        chatItem.appendChild(aiAnswer);
        chatItem.appendChild(copyButton);

        chatHistory.prepend(chatItem);

        input.value = "";

    } catch (error) {
    answer.innerText = "Something went wrong. Please check your internet and try again.";

    } finally {
        button.disabled = false;
        button.innerText = "Ask AI";
    }
});

// Clear Chat
clearButton.addEventListener("click", function () {
    const confirmClear = confirm("Are you sure you want to clear chat history?");

    if (confirmClear) {
        chatHistory.innerHTML = "";
        answer.innerText = "";
    }
});
// Send question by pressing Enter
input.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        button.click();
    }
});
