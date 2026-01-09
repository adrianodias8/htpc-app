FROM node:22-bullseye

WORKDIR /app

# Install dependencies for Electron (useful if we need to run/build headless or use specific tools)
# specific libraries might be needed for electron post-install scripts
RUN apt-get update && apt-get install -y \
    libnss3 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libgbm1 \
    libasound2 \
    libpangocairo-1.0-0 \
    libxss1 \
    libgtk-3-0 \
    graphicsmagick \
    icnsutils \
    xorriso \
    xz-utils \
    && rm -rf /var/lib/apt/lists/*

CMD ["npm", "start"]
