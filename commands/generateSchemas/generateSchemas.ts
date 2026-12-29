import ejs from 'ejs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { events } from '../../events/index.ts';

const __filename = fileURLToPath(import.meta.url);
console.log(__filename)

const __dirname = path.dirname(__filename);

async function generateSchemas() {
  const promises: Promise<void>[] = [];
  for (const [eventName, { type, eventTypes }] of Object.entries(events)) {
    const file = eventTypes ? "./eventSchema.ejs" : "./eventSchemaNoTypeEvent.ejs"
    const promise = new Promise<void>((resolve, reject) => {
      ejs.renderFile(path.join(__dirname, file), { eventName, type: type || 'Action', eventTypes }, (err: Error | null, str: string) => {
        if (err) {
          reject(err);
        }
        resolve(fs.writeFileSync(path.join(__dirname, `../../schemas/${eventName}.schema.json`), str));
      });
    });
    promises.push(promise);
  }
  await Promise.all(promises)
  await new Promise<void>((resolve, reject) => {
    ejs.renderFile(path.join(__dirname, "./filterConfigurationSchema.ejs"), { eventsName: Object.keys(events) }, (err: Error | null, str: string) => {
      if (err) {
        reject(err);
      }
      resolve(fs.writeFileSync(path.join(__dirname, `../../schemas/filter_configuration.schema.json`), str));
    });
  });
}

generateSchemas();
