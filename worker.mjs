import { httpServerHandler } from 'cloudflare:node';
import { port } from './server.mjs';

export default httpServerHandler({ port });
