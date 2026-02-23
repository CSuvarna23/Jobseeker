# Job Notification Tracker — Route Skeleton

This workspace contains a minimal React route skeleton for the Job Notification Tracker UI.

Implemented:
- Routes: `/`, `/dashboard`, `/settings`, `/saved`, `/digest`, `/proof`
- Top navigation with active deep-red underline and responsive hamburger menu
- Placeholder pages with serif headings and muted subtext
- KodNest Premium design tokens: off-white background (`#F7F6F3`) and deep red accent (`#8B0000`)

Quick start (if dependencies are already installed):

```powershell
npm run dev
```

If this repo doesn't have dependencies installed yet:

```powershell
npm install
npm run dev
```
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
