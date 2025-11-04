FROM node:alpine

ENV MONGO_USER=root
ENV MONGO_PASS=example
ENV MONGO_HOST=mongodb
ENV MONGO_PORT=27017
ENV MONGO_DB=mydatabase

WORKDIR /app

COPY package.json .

RUN npm install

COPY . .

EXPOSE 5000

ENTRYPOINT ["npm" , "run" , "dev"]
