import { address, line, links, root } from '../data';

/** The short text for AI readers. The long one, llms-full.txt, is made from the finished pages by scripts/texts.mjs. */
const text = `# Vladyslav Prytula

> ${line}

Vladyslav is open to a project or a job, in Bratislava or remote. A project goes in four steps: a free call, one small paid task at a price agreed on first, news every week, and the launch. The client owns the code and all accounts from day one. For 30 days, Vladyslav repairs anything the work breaks at no extra cost.

From August 2024 to December 2026, Vladyslav worked at XPAID, a company that makes payment products, and was the developer on three products there: Sendy, Gasless Wallet, and Tronergy. All three are live. The first versions of Gasless Wallet and Tronergy were written by hand, later versions with AI agents. The whole app Sendy was built with AI agents. Vladyslav decides what to build, checks it before release, and answers for the result.

- Works with: TypeScript, React, React Native, Expo, Next.js, Node.js, NestJS, PostgreSQL, Redis, Supabase, Telegram Mini Apps, Model Context Protocol (MCP), Claude Code, and Codex. Some Swift.
- Languages: English (B1), Ukrainian, and Russian.
- Work Vladyslav takes: a job as a product, full-stack, mobile, or founding engineer. A first version of a new product. The next part of an existing product. A place next to an existing team.
- Contact: ${address} or a free 15-minute call at ${links.call}

## Work with Vladyslav

- [Home page](${root}): for founders with an idea, how a project goes, and answers for people who hire one developer
- [CV and jobs](${root}hiring/): for companies and agencies, with experience, tools, languages, and work in a team
- [Unfinished apps](${root}existing-product/): taking an AI-made demo or an unfinished app to launch, or adding a part to a website
- [iPhone apps](${root}react-native-developer/): React Native and Expo for a freelance project or a job, and what Vladyslav built in Sendy
- [Work with AI agents](${root}ai-agents/): how the code of the agents is checked, and how the work is split between them
- [About](${root}about/): who Vladyslav is, what work comes next, and how this site is written

## Products

- [Sendy](${root}sendy/): iPhone app for sending digital dollars, in React Native and Expo with parts in Swift. About six months from first code to the App Store. Version 1.0 came out on 14 December 2026
- [Gasless Wallet](${root}gasless/): wallet inside Telegram with its bot and server, in React, NestJS, and PostgreSQL. It can pay up to 100 people at once
- [Tronergy](${root}tronergy/): paid web service that can lower the fees for companies that send digital dollars. It has a shop, billing, a dashboard, an API, and a Telegram bot, in Next.js, Node.js, TypeScript, PostgreSQL, and Redis

## Work anyone can check

- [Sendy in the App Store](${links.sendy}): the released app. The seller is XPAID
- [Tronergy for AI assistants](https://docs.tronergy.io/docs/guides/mcp): guide to the MCP server Vladyslav built. Claude or ChatGPT can place orders, up to a limit the customer sets for 24 hours
- [Tests of an open library](${links.testReport}): a tool changed the code on purpose in 1,001 ways, and the tests found 977
- [Which AI models know when to buy nothing?](${root}when-to-buy-nothing/): a test of seven AI models with ten decisions about a payment fee. There were 3 unsafe purchases in 210 answers, all from one model. Tronergy sells some of the options in the test
- [Open Mercato issue 1083](${links.mercato}): Vladyslav found why the customer portal reset every time someone opened another page. The maintainer built the fix

## Optional

- [All pages in one file](${root}llms-full.txt): the full text of this site
- [GitHub](${links.github}): public code and tests
- [LinkedIn](${links.linkedin}): work history
`;
export const GET = () => new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
