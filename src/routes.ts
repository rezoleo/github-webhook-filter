import type { FastifyInstance } from 'fastify';
import { type EventBody, handleEvents } from './handleEvents.ts';

export default async function routes(fastify: FastifyInstance) {
  fastify.post<{Body: EventBody}>('*', (request, reply) => {
    const { headers, body } = request;
    const event = headers['x-github-event'] as string;
    if (!event) {
      reply.code(400).send();
      return;
    }
    const {status, message} = handleEvents(event, body, fastify.log);
    reply.code(status).send(message);
  });
}
