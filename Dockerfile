
# ----------- Build Stage -----------
    FROM node:23 AS builder
    WORKDIR /usr/src/main/gold_pay_admin
    
    COPY package.json ./
    RUN npm install
    # ENV NODE_OPTIONS="--max-old-space-size=4096"
    COPY . .
    RUN npm run build
    # Check if dist directory exists and list its contents
    RUN ls -la /usr/src/main/gold_pay_admin/dist
    
    # ----------- Production Stage -----------
    FROM node:23 AS production
    
    WORKDIR /usr/src/main/gold_pay_admin
    
    COPY package.json ./
    RUN npm install --prod
    # ENV NODE_OPTIONS="--max-old-space-size=4096"
    COPY --from=builder /usr/src/main/gold_pay_admin/dist ./dist
    # Check if dist directory exists and list its contents in production stage
    RUN ls -la
    RUN ls -la /usr/src/main/gold_pay_admin/dist
    
    
    EXPOSE 3002
    
    CMD ["node", "dist/main.js"]