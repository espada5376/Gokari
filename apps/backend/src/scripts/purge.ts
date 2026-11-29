import { closeDb, db } from '../db/knex';
import { purgeSessions } from '../session/pg-store';

purgeSessions(db())
  .then((r) => console.log('Purge effectuée', r))
  .catch((err) => {
    console.error((err as Error).message);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
