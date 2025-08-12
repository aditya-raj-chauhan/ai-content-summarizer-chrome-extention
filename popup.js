document.getElementById('summarize-btn').addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    chrome.scripting.executeScript(
      {
        target: { tabId: tab.id },
        function: getArticleText
      },
      async (results) => {
        if (!results || !results[0] || !results[0].result) {
          document.getElementById('summary').innerText = "Unable to extract article text.";
          return;
        }

        const articleText = results[0].result.trim();
        console.log("Extracted text:", articleText);

        if (articleText) {
          try {
            const summary = await summarizeText(articleText);
            document.getElementById('summary').innerText = summary;
          } catch (error) {
            document.getElementById('summary').innerText = "Error summarizing text.";
            console.error("Summarization error:", error);
          }
        } else {
          document.getElementById('summary').innerText = "No meaningful text found.";
        }
      }
    );
  } catch (error) {
    console.error("Error executing script:", error);
  }
});

function getArticleText() {
  return document.body.innerText.trim();
}

async function summarizeText(text) {
  const apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=AIzaSyA1hn3rXrsXAPddXvn6_efCDaADnyHhHeI'; 

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        "contents": [{
          "parts": [{ "text": text }]
        }]
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.json();
    console.log("API Response:", data);

    if (data.candidates && data.candidates.length > 0 && data.candidates[0].content) {
      return data.candidates[0].content.parts[0].text.trim();
    } else {
      throw new Error("Invalid response structure or no content found");
    }
  } catch (error) {
    console.error("API request error:", error);
    return "Error: Could not summarize the text.";
  }
}
