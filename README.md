# Adeleye's portfolio: deploy guide (Vercel)

Files
- index.html: the whole site
- api/chat.js: the AI chat backend (holds your API key, never the page)
- Adeleye_Olalekan_CV.pdf: the CV download

Steps
1. Get an API key at console.anthropic.com. In Settings > Limits, set a low monthly spend limit (for example $5).
2. Create a GitHub repo and upload these files, keeping the api folder.
3. On vercel.com, click Add New > Project, import the repo, and deploy (no build settings needed).
4. In Vercel, open Settings > Environment Variables and add ANTHROPIC_API_KEY with your key. Redeploy once.
5. Open your site, tap the first dock icon (Ask AI) and ask a question.

Notes
- If the API is down or the key is missing, the chat still answers from your CV text.
- To change what the AI knows, edit the facts list at the top of api/chat.js, and the matching list in index.html.
- Optional: set a MODEL environment variable to use a different Claude model.
- Netlify: move chat.js to netlify/functions/ and ask me for the small wrapper change.
- PythonAnywhere: needs a paid plan to call the API, and a Flask version of chat.js.
