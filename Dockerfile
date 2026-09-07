# Use a Windows Node image
FROM stefanscherer/node-windows:18.17.1-windowsservercore-2019 AS build

# Set working directory
WORKDIR C:\app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --ignore-scripts

# Copy the rest of the app
COPY . .

# Optional: Run scripts only if needed
# RUN node scripts/updateVersion.js

# Build your app (adjust command for your framework)
RUN npm run build

# Define the final image (optional)
# FROM mcr.microsoft.com/windows/servercore:ltsc2019
# COPY --from=build C:\app\dist C:\app
