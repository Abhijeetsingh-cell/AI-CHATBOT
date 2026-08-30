
const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendButton = document.getElementById("send-button");
const deleteChatButton = document.getElementById("delete-chat");


// ===============================
// LOAD SAVED CONVERSATION
// ===============================

let conversation =
    JSON.parse(localStorage.getItem("conversation")) || [];


// Display previous messages
conversation.forEach((message) => {

    const div = document.createElement("div");

    if (message.role === "user") {
        div.classList.add("user-message");
    } else {
        div.classList.add("bot-message");
    }

    div.textContent = message.text;

    chatBox.appendChild(div);
});


// ===============================
// SAVE CONVERSATION
// ===============================

function saveConversation() {

    localStorage.setItem(
        "conversation",
        JSON.stringify(conversation)
    );
}


// ===============================
// SEND MESSAGE
// ===============================

async function sendMessage() {

    const message = userInput.value.trim();

    if (message === "") {
        return;
    }


    // -------------------------------
    // Show user message
    // -------------------------------

    const userMessage = document.createElement("div");

    userMessage.classList.add("user-message");

    userMessage.textContent = message;

    chatBox.appendChild(userMessage);


    // -------------------------------
    // Save user message
    // -------------------------------

    conversation.push({
        role: "user",
        text: message
    });

    saveConversation();


    // Clear input
    userInput.value = "";

    chatBox.scrollTop = chatBox.scrollHeight;


    // -------------------------------
    // Loading message
    // -------------------------------

    const loadingMessage = document.createElement("div");

    loadingMessage.classList.add("bot-message");

    loadingMessage.textContent = "Thinking...";

    chatBox.appendChild(loadingMessage);


    try {

        // -------------------------------
        // Send conversation to Vercel
        // -------------------------------

        const response = await fetch("/api/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                conversation: conversation
            })

        });


        const data = await response.json();


        if (!response.ok) {

            throw new Error(
                data.error || "Something went wrong"
            );

        }


        // Remove "Thinking..."
        loadingMessage.remove();


        // -------------------------------
        // Show AI response
        // -------------------------------

        const botMessage = document.createElement("div");

        botMessage.classList.add("bot-message");

        botMessage.textContent = data.reply;

        chatBox.appendChild(botMessage);


        // -------------------------------
        // Save AI response
        // -------------------------------

        conversation.push({
            role: "model",
            text: data.reply
        });

        saveConversation();


        chatBox.scrollTop = chatBox.scrollHeight;

    }

    catch (error) {

        console.error(error);

        loadingMessage.textContent =
            "Sorry, something went wrong: " + error.message;

    }

}


// ===============================
// SEND BUTTON
// ===============================

sendButton.addEventListener(
    "click",
    sendMessage
);


// ===============================
// ENTER KEY
// ===============================

userInput.addEventListener(
    "keydown",
    (event) => {

        if (event.key === "Enter") {
            sendMessage();
        }

    }
);


// ===============================
// DELETE CHAT
// ===============================

deleteChatButton.addEventListener(
    "click",
    () => {

        const confirmed = confirm(
            "Are you sure you want to delete the entire chat?"
        );


        if (!confirmed) {
            return;
        }


        // Delete localStorage
        localStorage.removeItem("conversation");


        // Clear JavaScript memory
        conversation = [];


        // Clear screen
        chatBox.innerHTML = "";


        // Add fresh welcome message
        const botMessage =
            document.createElement("div");

        botMessage.classList.add("bot-message");

        botMessage.textContent =
            "Hello! How can I assist you today?";

        chatBox.appendChild(botMessage);

    }
);

