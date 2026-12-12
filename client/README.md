# Клиент Questionnaire

React + TypeScript + Vite. Инструкции по запуску, архитектуре, API и проверкам находятся в [руководстве разработчика](../docs/development.md).

Команды из каталога client:

```sh
npm ci
npm run dev
npm run lint
npm test
npm run build
```

Vite слушает localhost:5173 и проксирует `/api` на localhost:3000. Production-сборку обслуживает Nginx в Docker. Настраиваемый API URL: `VITE_API_URL`, по умолчанию `/api`.
