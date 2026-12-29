# Browser, Java und Firebase-Emulatoren für npm run test:e2e
FROM mcr.microsoft.com/playwright:v1.66.1-noble
RUN apt-get update -qq && apt-get install -y -qq openjdk-21-jre-headless && npm i -g --silent firebase-tools@14 && firebase setup:emulators:firestore
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --silent && npm i --silent --no-save --legacy-peer-deps @firebase/rules-unit-testing
COPY . .
CMD ["bash", "tests/lauf.sh"]
