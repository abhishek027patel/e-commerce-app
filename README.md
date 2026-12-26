# Themed marketplace

An online store where every category has its own look, and an admin can change that look without touching code.

![Pointing at a category changes the whole homepage to its theme](docs/homepage-hover.jpg)

## What works today

- **Nine themed categories.** Each has its own colours, lettering, corners, motion and banner layout. Hovering over one on the homepage previews its theme, and its photo grows into the category page when you click.
- **Admin panel** at `/admin`. Edit the store name, homepage, categories, themes and photos with a live preview. Save a draft, publish it, or go back to an earlier version.
- **Checks before publishing.** Text must reach a contrast of 4.5 to 1. Uploaded photos must be at least 1600 pixels wide.
- **AI assistant** that suggests changes for the admin to accept or reject. It works with OpenAI, Claude, Gemini, Grok, Ollama or any server that accepts the chat completions format.
- **Search, filters, sorting and a cart** over a sample catalogue.

| Category page | Admin panel |
| --- | --- |
| ![Fashion category](docs/category.jpg) | ![Theme editor](docs/admin.jpg) |

## Run it

You need Node.js 22 or newer.

```bash
cd shop
npm install
npm run setup   # creates .env.local with a random admin password
npm run dev
```

Open http://localhost:3000, and http://localhost:3000/admin to edit. Your login is in `shop/.env.local`.

### Connect an AI provider (optional)

Fill these in `shop/.env.local`, then restart. The key never reaches the browser.

| Setting | Value |
| --- | --- |
| `AI_PROVIDER` | `openai`, `anthropic`, `gemini`, `grok`, `ollama` or `custom` |
| `AI_MODEL` | The model name from your provider |
| `AI_API_KEY` | Your key. Not needed for Ollama |
| `AI_BASE_URL` | Only for `custom`, or to change the default address |

## How it is built

Next.js, React, TypeScript and Tailwind CSS.

- **A theme is data.** `lib/content/theme.ts` turns it into CSS variables, and every component reads those.
- **AI is never trusted.** It can only propose values for a fixed list of fields, and each one passes the same validation as a person's edit. See `lib/ai/suggest.ts`.
- **One guard for admin routes.** `adminRoute` in `lib/api.ts` checks the login and the request's origin.

Tests cover validation, contrast, search and all six AI providers against a fake server. Run them with `npm test`.

## Next

Content is stored in a JSON file and the catalogue is sample data. A Spring Boot and PostgreSQL backend will take over the `/api/v1` routes, then add:

- [ ] Customer, seller and employee accounts with roles
- [ ] Product and stock management
- [ ] Orders with stock reservation
- [ ] Razorpay test payments
- [ ] Seller storefronts using the same theme engine
- [ ] Redis caching and a live deployment

Products and prices are invented. Photos are from [Unsplash](https://unsplash.com).
