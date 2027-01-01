# 💘 Agedate

**Live:** https://agedate.vercel.app

What age is it OK to date? Agedate answers with the "half your age plus seven" rule and the memes
around it, in three modes:

- **Me**: your range, a chart of where it is heading, and what the internet's other rules say.
- **Us two**: the verdict on two ages, and how long to wait if it is a bad one.
- **Game**: "Pass or yikes?", the rule against the clock.

A range or a verdict becomes an image for an Instagram or Facebook story, and a link opens the same
verdict or challenges a friend to beat a streak.

A full stack portfolio project of [Štěpán Omelka](https://stepan-omelka-portfolio.vercel.app): an
[Angular](https://angular.dev) frontend and a [NestJS](https://nestjs.com) API in one repo,
deployed together as one project on [Vercel](https://vercel.com).

| Project                        | What                                        |
| :----------------------------- | :------------------------------------------ |
| [`web`](./web/README.md)       | Angular 22 single-page app: the three modes |
| [`api`](./api/README.md)       | NestJS 12 app: draws the story image        |
| [`shared`](./shared/README.md) | The dating-range rule, imported by both     |

## 🏛️ Architecture

See [_Architecture_](./ARCHITECTURE.md) for how the projects fit together, the tech stack and the
deployment.

## 🤝 Contributing

See [_Contributing_](./CONTRIBUTING.md) for scripts and Git conventions. To get going:

```sh
npm install   # installs the root, api/ and web/
npm run dev   # both dev servers; open http://localhost:4400
```

## 🔤 Credits

The story image uses [Inter](https://rsms.me/inter/) by Rasmus Andersson, under the SIL Open Font
License ([`api/src/image/fonts/OFL.txt`](./api/src/image/fonts/OFL.txt)).
