# evAIdence Extension

**AI can help with the work. It should not cost you your credibility.**

The evAIdence browser extension helps you explain how you used AI on a specific piece of work. It keeps a record of the pages you visited while working. You choose which pages to include, add links to AI conversations, and describe in your own words what you checked, changed, or decided to leave out.

This repository contains the **version 0.1 prototype** by Cheryl Abram of Ypifany LLC. You can also explore the [evAIdence web app](https://ypifany.github.io/ai-reliance-check/) to create a Work Receipt and compare how you use AI over time.

## Create a work record

1. Open the extension, name your work, and select **Start recording pages**.
2. When you finish, select **Stop and review**. Remove any personal or unrelated pages.
3. Add any AI chat links you want to share. Use the optional note to explain your decisions, including work you did away from the browser.
4. Select **Download report** to save an HTML file you can read offline and share with your work. Select **Download data file** to keep a JSON backup.

The report groups recognized AI tools separately from other pages. Time on a page cannot tell someone what you read, whether you agreed with a suggestion, or who made a decision. Your account gives that activity meaning.

## What gets recorded

During a work session, the evAIdence recorder saves the active page’s title, full address, and visit times in this browser. Full addresses can include private details, such as search terms or local file paths. Review the addresses, chat links, and note before sharing.

**Stopping a work record ends that session.** In this prototype, the original site timer runs separately and can still record time spent on websites outside a work session.

## Run the prototype from source

With Node.js and pnpm installed, run these commands from the repository root.

```sh
pnpm install
pnpm run dev
```

After the first build finishes, open `chrome://extensions` in Chrome, turn on **Developer mode**, select **Load unpacked**, and choose the `dist` folder. Some extension names and icons still reflect the original project.

See the [development notes](evaidence/README.md) for implementation details and remaining work before release.

## Credits and licensing

Cheryl Abram of Ypifany LLC built evAIdence Extension on [Web Activity Time Tracker](https://github.com/Stigmatoz/web-activity-time-tracker) by Alex Khrisanfov. The [MIT license](LICENSE) covers the original code. [NOTICE.md](NOTICE.md) explains the separate licensing of Ypifany’s work in the `evaidence/` folder and the relationship between the two projects.
