process.env.GEMINI_API_KEY


export default async function handler(req, res) {

    if (req.method !== "POST") {

        return res.status(405).json({
            error: "Method not allowed"
        });

    }


    try {

        const { conversation } = req.body;


        if (!conversation || conversation.length === 0) {

            return res.status(400).json({
                error: "Conversation is empty"
            });

        }


        // Convert our conversation format
        // into Gemini format

        const contents = conversation.map((message) => ({

            role: message.role === "user"
                ? "user"
                : "model",

            parts: [
                {
                    text: message.text
                }
            ]

        }));


        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=" +
            process.env.GEMINI_API_KEY,
            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    contents: contents
                })

            }
        );


        const data = await response.json();


        if (!response.ok) {

            return res.status(response.status).json({
                error:
                    data.error?.message ||
                    "Gemini API error"
            });

        }


        const reply =
            data.candidates[0].content.parts[0].text;


        return res.status(200).json({
            reply: reply
        });

    }

    catch (error) {

        console.error(error);

        return res.status(500).json({
            error: "Internal server error"
        });

    }

}

