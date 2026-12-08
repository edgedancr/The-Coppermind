Page to Coppermind (v2.0.1)

Install
1. Keep the folder somewhere permanent.
2. Chrome > chrome://extensions > Developer mode on > Load unpacked > pick this folder. Pin it with the puzzle-piece icon.
   Updating from 1.x: click the reload arrow on the extension. It asks for no new permissions.

Use
1. On a web page, click the extension icon. A window shows what it found.
2. Check Title, Author, Site and the dates, and fix anything wrong. Other authors it found are buttons under the field.
   "Originally published" is filled when the page has a sentence saying so.
3. Check the images. Ticked ones are saved. Tiny images, and images the text extraction left out, start unticked.
4. Press "Save page and images".
5. You can close the window; the save carries on. The icon shows a green check, or ! if something failed (hover
   for the reason). Chrome also lists each saved file in its downloads.

PDF
If the page has a link that looks like a PDF of the article, a box at the top offers "Save the PDF instead".
Open the PDF afterward to check that it has the figures. The PDF doesn't record the page's address, so give the
address when you ask for the ingest. Other PDF links are listed under "Other PDF links on this page".

Where things go (the vault is "The Coppermind" inside your Downloads folder)
- Page:   Ingestion/Raw/<Site> - <Title>.md
- PDF:    Ingestion/Raw/<Site> - <Title>.pdf
- Images: _attachments/Web/<Title> <code>/<Title> <code> 1.jpg, 2.jpg, ... (the code comes from the page's address)
If the vault moves, or Chrome's download location isn't Downloads, change VAULT_FOLDER at the top of background.js.
Chrome's "Ask where to save each file" setting must be off.

Output
Title line, URL, Author / Published / Originally published / Accessed, a count of images, "Text:", then the article
as Markdown. Each saved image is embedded where it was, as ![[file name]]. An image that failed to download says
"[Image not saved: ...]" with its address. Ads, menus and comments are stripped (Mozilla Readability + Turndown).

Limits
- Drawings made inside the page (SVG, canvas) and embedded frames or videos can't be saved; the window and the
  header say how many there are. Pictures set as page backgrounds are not noticed at all.
- Some sites refuse a second download of an image, or need a sign-in; those are reported as failed.
- If you don't ingest a page, delete its folder in _attachments/Web/ as well as the file in Ingestion/Raw.
- Pages with no article text (apps, dashboards, search results) can't be saved as text.

Libraries in lib/: Readability (Apache-2.0), Turndown and turndown-plugin-gfm (MIT).
