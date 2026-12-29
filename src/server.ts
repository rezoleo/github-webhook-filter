import fastify from 'fastify';
import routes from './routes.ts';


const envToLogger = {
  development: {
    transport: {
      target: 'pino-pretty',
      options: {
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname',
      },
    },
  },
  production: true,
  test: false,
};

const server = fastify({
  logger: envToLogger[process.env.NODE_ENV?.toLowerCase() ?? "production"] ?? true // defaults to true if no entry matches in the map
});

server.register(routes);

server.listen({host: process.env.HOST || "127.0.0.1", port: Number(process.env.PORT) || 3000}, (err, address) => {
  if (err) {
    server.log.error(err);
    process.exit(1);
  }
  server.log.info(`Server listening at ${address}`);
});

async function closeGracefully(signal: NodeJS.Signals) {
  server.log.info(`Received signal to terminate: ${signal}`);

  await server.close();
  process.kill(process.pid, signal);
}
process.once('SIGINT', closeGracefully);
process.once('SIGTERM', closeGracefully);
