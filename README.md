# MeshAI

Upload documents and ask questions about them with AI.

- `client/`: React + TypeScript frontend (Vite)
- `server/`: Express + TypeScript backend

## Run the frontend

Run `npm install` first. Part 4 added new packages
(`react-router-dom` and `react-markdown`), and TypeScript
shows "Cannot find module" errors if they are not installed.

    cd client
    npm install
    npm run dev

## Check TypeScript

    cd client
    npm install
    npx tsc -b

This finishes with no errors.
