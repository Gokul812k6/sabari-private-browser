import { startMockServer } from './server';

const port = Number(process.env.MOCK_PORT) || 4010;
const { url } = await startMockServer(port);
console.log(`Mock server running at ${url}`);
console.log(`Run the app against it with SABARI_MOCK_URL=${url}/`);
