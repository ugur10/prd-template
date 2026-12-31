# <img src="docs/mark.svg" width="34" height="34" align="center" alt="">  Brief · PRD template

**[Download the one-page template (.md)](https://github.com/ugur10/prd-template/releases/latest/download/PRD.md)** · **[Start a blank PRD in Brief ↗](https://brief-by-ugur.welcomingjaguar34.chatgpt.site/#new)**

Open the file in any text editor and replace the prompts. Under **Scope**, enter a user flow one step per line and add acceptance criteria. Brief saves drafts in this browser. **Save .md** downloads a copy.

<details>
<summary>Copy the template here</summary>

```markdown
# [Feature name]

[Owner] · [Target date] · Draft

## Problem
[Who gets stuck, at which step, and what do they do today?]

## Proposed change
[Describe the shortest path from the user's first action to a useful result.]

## First release
- [ ] [What must someone be able to do?]
- [ ] [What happens when something goes wrong?]

Out of scope — [What can wait?]

## Success
[Move a metric from baseline to target by date. What must stay healthy?]

## Rollout
[Who tries it first? What would make us pause or roll back?]

## Open question
[What decision is still needed, who will make it, and by when?]
```

</details>

[Resume in Brief](https://brief-by-ugur.welcomingjaguar34.chatgpt.site) · [Detailed template](PRD_TEMPLATE.md) · [Completed example](EXAMPLE_PRD.md) · [Offline editor](https://github.com/ugur10/prd-template/releases/latest/download/Brief.html)

[![Set a target, change the cover and preview a product brief](docs/demo.gif)](https://brief-by-ugur.welcomingjaguar34.chatgpt.site)

<details>
<summary>Using Brief offline and building from source</summary>

Open the downloaded `Brief.html` in your browser. Choose **Brief → New brief** or edit the example. Find saved drafts in the **Brief** menu. Use the arrow beside **Save .md** to copy Markdown or print to PDF.

The online and offline editors save separately. A Markdown download is an editable text file. Keep a copy before clearing browser data or changing devices.

To run from source, open `index.html` with the other files beside it. Build the standalone editor with Go 1.22 or newer.

```sh
node --check brief.js
go vet build.go
go run build.go
python -m pip install playwright==1.56.0
python -m playwright install chromium
python tests/brief.py Brief.html
```

</details>

Ugur Yavas dedicates [PRD.md](PRD.md), [PRD_TEMPLATE.md](PRD_TEMPLATE.md) and the copyable template above to the public domain under [CC0 1.0](LICENSES/CC0-1.0.txt). Use them without attribution.

[MIT License](LICENSE) for the editor and completed example · [Font notices](type.css)

Reopen a Markdown file from Brief 1.3 using **Brief → Open Brief .md as a copy**. Use an unchanged export up to 1 MB. The new copy uses the default cover.
