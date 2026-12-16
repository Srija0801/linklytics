

process.env.JWT_SECRET = "test-only-secret-key-at-least-32-characters";
process.env.JWT_EXPIRES_IN = "1d";
const mongoose = require("mongoose");
const os = require("os");
const { MongoMemoryReplSet } = require("mongodb-memory-server");


let mongoServer;
beforeAll(async () => {
  mongoServer = await MongoMemoryReplSet.create({
  replSet: {
    count: 1,
    storageEngine: "wiredTiger",
  },
});

  await mongoose.connect(mongoServer.getUri(), {
  runtimeAdapters: {
    os: os,
  },
});

  const User = require("../models/User");
  const URL = require("../models/URL");
  const Click = require("../models/Click");

  await Promise.all([
    User.init(),
    URL.init(),
    Click.init(),
  ]);
}, 60000);

beforeEach(async () => {
  const collections = mongoose.connection.collections;

  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();

  if (mongoServer) {
    await mongoServer.stop();
  }
});