import { address, available, links, root } from '../data';

/** The short text for AI readers. The long one, llms-full.txt, is made from the finished pages by scripts/texts.mjs. */
const text = `# Vladyslav Prytula

> Product engineer and React Native developer in Bratislava, Slovakia. He builds whole products with AI agents, from the first idea to the release. Available from ${available} for a job or a project, in Bratislava or remote.

From August 2024 to December 2026, he worked at XPAID, a company that makes payment products. He was the developer on three products there: Sendy, Gasless Wallet, and Tronergy. All three are live. He wrote the first versions of Gasless Wallet and Tronergy by hand and built later versions with AI agents. He built the whole app Sendy with AI agents.

- Works with: TypeScript, React, React Native, Expo, Next.js, Node.js, NestJS, PostgreSQL, Redis, Supabase, Telegram Mini Apps, Model Context Protocol (MCP), Claude Code, and Codex. Some Swift.
- Languages: English, Ukrainian, and Russian.
- Work he takes: a job as a product, full-stack, mobile, or founding engineer. A first version of a new product. The next part of an existing product. A place next to an existing team.
- Contact: ${address} or a free 15-minute call at ${links.call}

## Work with him

- [For hiring](${root}hiring/): experience, tools, languages, and how he works in a team
- [New product](${root}new-product/): how a project starts, from a sketch or an AI-made demo to the first version
- [React Native and Expo](${root}react-native-developer/): iPhone apps for a freelance project or a job, and what he built in Sendy
- [Existing product](${root}existing-product/): finishing an app, adding a feature, or building the next version
- [How he works with AI agents](${root}ai-agents/): how he splits the work between agents, and what he checks himself
- [About](${root}about/): who he is, what work he wants next, and how he writes this site

## Products

- [Sendy](${root}sendy/): iPhone app for sending digital dollars, in React Native and Expo with parts in Swift. About six months from first code to the App Store. Version 1.0 came out on 14 December 2026
- [Gasless Wallet](${root}gasless/): wallet inside Telegram with its bot and server, in React, NestJS, and PostgreSQL. It can pay up to 100 people at once
- [Tronergy](${root}tronergy/): paid web service that can lower the fees for companies that send digital dollars. It has a shop, billing, a dashboard, an API, and a Telegram bot, in Next.js, Node.js, TypeScript, PostgreSQL, and Redis

## Work anyone can check

- [Sendy in the App Store](${links.sendy}): the released app. The seller is XPAID
- [Tronergy for AI assistants](https://docs.tronergy.io/docs/guides/mcp): guide to the MCP server he built. Claude or ChatGPT can place orders, up to a limit the customer sets for 24 hours
- [Tests of his open library](${links.testReport}): a tool changed the code on purpose in 1,001 ways, and the tests found 977
- [Which AI models know when to buy nothing?](${root}when-to-buy-nothing/): his test of seven AI models with ten decisions about a payment fee. There were 3 unsafe purchases in 210 answers, all from one model. Tronergy sells some of the options in the test
- [Open Mercato issue 1083](${links.mercato}): he found why the customer portal reset every time someone opened another page. The maintainer built the fix

## Optional

- [All pages in one file](${root}llms-full.txt): the full text of this site
- [GitHub](${links.github}): public code and tests
- [LinkedIn](${links.linkedin}): work history
`;
export const GET = () => new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
